# laohan-prompts（老韩 AI 提示词速查站）

> 线上地址：`https://prompt.hanzhenhua.com` 与 `https://prompt.ohgugu.top`（纯静态站，无后端无数据库；部署目标通过环境变量或本地未跟踪 `.deploy.env` 的 `PROMPTS_REMOTE_HOST` / `PROMPTS_REMOTE_DIR` 注入，不将服务器 IP 入仓）。

## 一键自验与发布闭环
- 全量自验（数据 Schema / 步骤连续性 / 占位符守卫 + JS 语法 + README 计数同步 + 本地 HTTP 200 实测探针）：`node scripts/check.mjs`
- 本地预览：`python3 -m http.server 8765`
- 发布线上（先跑自验再增量 rsync 至阿里云，不触碰其他站点）：`bash scripts/deploy.sh`

## 关键约定与避坑
- 数据单一真源在 `data/prompts.js`；修改提示词只改数据文件，不要在 `index.html` 硬编码文案或条目总数。
- 保持零外部 CDN 依赖（字体、图标、逻辑全部本地原生），确保国内任意网络秒开。
- 联动本机 Skills/工具时保持与 `~/.agents/skills/`（`impeccable`、`huashu-design`、`chrome-use`、`laohan-leader`、`laohan-chushihua`、`laohan-review`、`laohan-jiaojie`、`laohan-shouwei`、`laohan-sousuo`、`aihot`、`agent-reach`、`archify`）及 Claude Code MCP（`huashu-chrome`）真实名称一致，同时在提示词正文保留跨宿主优雅回退表述。
- 正文里的中文方括号 `【...】` 专用于「填空复制」弹窗提取占位符；非占位符示例改用 `[...]` 或 `「...」`。
