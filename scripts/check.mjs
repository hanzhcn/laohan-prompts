#!/usr/bin/env node
/** 一键自验闭环：数据 Schema 校验 + JS 语法校验 + 本地静态 HTTP 200 实测探针。 */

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
  assert.ok(Array.isArray(prompts) && prompts.length >= 25, '提示词条目异常偏少');

  const validCats = new Set(categories.map((c) => c.id));
  const ids = new Set();
  for (const item of prompts) {
    assert.ok(item.id && !ids.has(item.id), `重复或缺失 id: ${item.id}`);
    ids.add(item.id);
    assert.ok(validCats.has(item.category), `非法分类 ${item.category} (${item.id})`);
    assert.ok(typeof item.title === 'string' && item.title.trim().length >= 3, `标题过短: ${item.id}`);
    assert.ok(typeof item.when === 'string' && item.when.trim().length >= 5, `场景说明缺失: ${item.id}`);
    assert.ok(typeof item.prompt === 'string' && item.prompt.trim().length >= 20, `提示词正文过短: ${item.id}`);
    assert.ok(Array.isArray(item.skills), `skills 必须是数组: ${item.id}`);
  }

  // 校验核心本机 Skills / MCP 联动均已覆盖
  const allSkills = new Set(prompts.flatMap((p) => p.skills));
  for (const mustSkill of ['impeccable', 'huashu-chrome', 'laohan-leader', 'laohan-chushihua', 'laohan-review', 'laohan-sousuo']) {
    assert.ok(allSkills.has(mustSkill), `缺少核心本机工具联动: ${mustSkill}`);
  }

  // 校验 app.js 语法合法
  const appSrc = readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  new vm.Script(appSrc, { filename: 'app.js' });

  return { categoriesCount: categories.length, promptsCount: prompts.length, skillsCount: allSkills.size };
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
  `ALL CHECKS PASSED: categories=${stats.categoriesCount}, prompts=${stats.promptsCount}, linked_skills=${stats.skillsCount}`,
);
