# laohan-prompts（老韩 AI 提示词速查站）

> 线上地址：`https://prompt.hanzhenhua.com` 与 `https://prompt.ohgugu.top`（纯静态站，无后端无数据库；部署目标通过环境变量或本地未跟踪 `.deploy.env` 的 `PROMPTS_REMOTE_HOST` / `PROMPTS_REMOTE_DIR` 注入，不将服务器 IP 入仓）。

## 一键自验与发布闭环
- 全量自验（数据 Schema 校验 + HTML/CSS/JS 语法检查 + 本地 HTTP 200 实测探针）：`node scripts/check.mjs`
- 本地预览：`python3 -m http.server 8765`
- 发布线上（先跑自验再增量 rsync 至阿里云，不触碰其他站点）：`bash scripts/deploy.sh`

## 关键约定与避坑
- 数据单一真源在 `data/prompts.js`；修改提示词只改数据文件，不要在 `index.html` 硬编码文案。
- 保持零外部 CDN 依赖（字体、图标、逻辑全部本地原生），确保国内任意网络秒开。
- 涉及联动本机 Skill（如 `impeccable`、`laohan-leader`、`laohan-chushihua`、`laohan-review`）时，保持与 `~/.agents/skills/` 真实名称一致。
