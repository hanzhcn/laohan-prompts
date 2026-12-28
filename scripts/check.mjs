#!/usr/bin/env node
/** 一键自验闭环：数据 Schema / 步骤连续性 / 占位符守卫 + JS 语法校验 + 文档一致校验 + 本地静态 HTTP 200 探针。 */

import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function loadAndValidateData() {
  const src = readFileSync(path.join(ROOT, 'data/prompts.js'), 'utf8');
  const sandbox = { window: {} };
  vm.runInNewContext(src, sandbox, { filename: 'data/prompts.js' });

  const categories = sandbox.window.LAOHAN_CATEGORIES;
  const prompts = sandbox.window.LAOHAN_PROMPTS;
  assert.ok(Array.isArray(categories) && categories.length >= 6, '分类配置缺失');
  assert.ok(Array.isArray(prompts) && prompts.length >= 35, '提示词条目异常偏少');

  const allCat = categories.find((c) => c.id === 'all');
  assert.ok(allCat && !/\d+\s*条/.test(allCat.desc), 'all 分类 desc 不应硬编码数量，避免与顶部动态计数重复');

  const validCats = new Set(categories.map((c) => c.id));
  const ids = new Set();
  let placeholderCards = 0;

  for (const item of prompts) {
    assert.ok(item.id && !ids.has(item.id), `重复或缺失 id: ${item.id}`);
    ids.add(item.id);
    assert.ok(validCats.has(item.category), `非法分类 ${item.category} (${item.id})`);
    assert.ok(typeof item.title === 'string' && item.title.trim().length >= 3, `标题过短: ${item.id}`);
    assert.ok(typeof item.when === 'string' && item.when.trim().length >= 5, `场景说明缺失: ${item.id}`);
    assert.ok(typeof item.prompt === 'string' && item.prompt.trim().length >= 20, `提示词正文过短: ${item.id}`);
    assert.ok(Array.isArray(item.skills), `skills 必须是数组: ${item.id}`);

    // 防止提示词或用法提示里遗留“需要用户自己手动改字”的半成品指令
    const combined = `${item.prompt}\n${item.tip || ''}`;
    assert.ok(!/把最后一句改成|在末尾加一句/.test(combined), `发现需手动改词的半成品提示: ${item.id}`);

    // 防止非占位符中文方括号（如【进度 1/4】）被填空弹窗误判
    const placeholders = [...item.prompt.matchAll(/【([^】]{1,40})】/g)].map((m) => m[1]);
    for (const tok of placeholders) {
      assert.ok(!/^进度\s*\d/.test(tok), `非占位符方括号被误判 (${item.id}): 【${tok}】`);
    }
    if (placeholders.length > 0) placeholderCards += 1;
  }

  // 校验三大有序工程分类步骤编号从 1 开始严格连续、无重复无跳号
  for (const orderedCat of ['dev', 'frontend', 'refactor']) {
    const steps = prompts
      .filter((p) => p.category === orderedCat)
      .map((p) => p.step)
      .sort((a, b) => a - b);
    assert.ok(steps.length >= 3, `有序分类 ${orderedCat} 条目过少`);
    steps.forEach((step, idx) => {
      assert.equal(step, idx + 1, `有序分类 ${orderedCat} 步骤不连续: ${steps.join(',')}`);
    });
  }

  // 校验核心本机 Skills / 浏览器工具联动均已覆盖
  const allSkills = new Set(prompts.flatMap((p) => p.skills));
  for (const mustSkill of [
    'impeccable',
    'huashu-design',
    'huashu-chrome',
    'chrome-use',
    'laohan-leader',
    'laohan-chushihua',
    'laohan-review',
    'laohan-jiaojie',
    'laohan-shouwei',
    'laohan-sousuo',
  ]) {
    assert.ok(allSkills.has(mustSkill), `缺少核心本机工具联动: ${mustSkill}`);
  }

  // 校验 README 条目总数与数据真源保持一致
  const readme = readFileSync(path.join(ROOT, 'README.md'), 'utf8');
  assert.ok(
    readme.includes(`**${prompts.length} 条**`) || readme.includes(`${prompts.length} 条提示词全景`),
    `README.md 提示词总数未同步为 ${prompts.length}`,
  );

  // 校验 app.js 语法合法
  const appSrc = readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  new vm.Script(appSrc, { filename: 'app.js' });

  return {
    categoriesCount: categories.length,
    promptsCount: prompts.length,
    skillsCount: allSkills.size,
    placeholderCards,
  };
}

async function runHttpProbe() {
  const mime = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
  };
  const server = http.createServer((req, res) => {
    const cleanPath = (req.url || '/').split('?')[0];
    const rel = cleanPath === '/' ? 'index.html' : cleanPath.replace(/^\/+/, '');
    const full = path.join(ROOT, rel);
    if (!full.startsWith(ROOT) || !existsSync(full)) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': mime[path.extname(full)] || 'application/octet-stream' });
    res.end(readFileSync(full));
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  try {
    for (const p of ['/', '/styles.css', '/data/prompts.js', '/app.js']) {
      const resp = await fetch(`http://127.0.0.1:${port}${p}`);
      assert.equal(resp.status, 200, `${p} 返回非 200: ${resp.status}`);
      const text = await resp.text();
      assert.ok(text.length > 100, `${p} 内容异常偏短`);
      if (p === '/') {
        assert.ok(text.includes('id="promptGrid"'), 'index.html 缺少主容器');
        assert.ok(!text.includes('fonts.googleapis.com'), '禁止引入境外外部 CDN');
      }
    }
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

const stats = loadAndValidateData();
await runHttpProbe();
console.log(
  `ALL CHECKS PASSED: categories=${stats.categoriesCount}, prompts=${stats.promptsCount}, linked_skills=${stats.skillsCount}, fill_cards=${stats.placeholderCards}`,
);
