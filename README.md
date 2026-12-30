# ⌘ 老韩 AI 提示词速查（laohan-prompts）

> **在线直接用**：[https://prompt.hanzhenhua.com](https://prompt.hanzhenhua.com) · 备用地址：[https://prompt.ohgugu.top](https://prompt.ohgugu.top)
>
> **老韩AI 公开矩阵**：[官网 laohan.ai](https://laohan.ai) · [laohan-skills 技能包](https://github.com/hanzhcn/laohan-skills) · [Skills 体检仪表盘](https://github.com/hanzhcn/laohan-skillsdoctor) · [数字人智能体](https://a.hanzhenhua.com) · 抖音「**老韩AI**」

一个**零依赖、纯静态、打开秒用、跨宿主通用**的 AI 编程、重构、前端体验与深度思考提示词速查站。  
精选 **38 条**经过真实工程与决策实战验证的高密度提示词，融合整理自 **Lauren Tan（`@poteto` / `pstack`）**、**Boris Cherny（Claude Code）**、**Simon Willison**、**Andrej Karpathy**、**Anthropic / Dex Horthy**、**Garry Tan（YC CEO / `gstack`）**、**Shreyas Doshi**、**数字生命卡兹克（`aihot.news/prompts`）** 与老韩日常 AI 工程工作流。

---

## ✨ 为什么做这个站

平时写代码、重构老项目、改前端或做决策时，最容易踩的坑不是模型不够强，而是**随手一句太宽泛**（比如“帮我审核下”“优化一下”），结果模型要么泛泛吹捧，要么在错误假设上叠补丁、越改越重。

这个速查站把高频工程与决策场景固化成 **38 张即点即用的高杠杆卡片**：

- **重点覆盖高频工程三主线**：`开发高频（1→11）`、`前端体验（1→4）`、`深度重构（1→7）` 共占 22 张核心卡，用专属底色 + 大号步骤角标，严格按真实研发动线顺着复制即可。
- **跨宿主通用 + Skills 无缝联动**：既深度联动本机 Skills 与浏览器工具（如 `laohan-leader` / `laohan-review` / `laohan-jiaojie` / `laohan-shouwei` / `laohan-chushihua` / `laohan-sousuo` / `impeccable` / `huashu-design` / `huashu-chrome` / `chrome-use`），又在正文内置优雅回退表述，在 **Claude Code、Antigravity CLI、Paseo、Codex、Cursor 或任意网页聊天框** 中均可直接复制即用，无需手动改词。
- **一键复制 + 填空弹窗**：绝大多数工程卡点一下直接粘贴发送；需要填写具体对象的模板自动提供「填空复制」实时预览替换。
- **极速本地体验**：零外部 CDN、零框架构建、零后端数据库，纯原生 HTML / CSS / JS，内置全文搜索（快捷键 `/`、`Esc`）、星标收藏（`localStorage`）与深浅色主题切换。

---

## 🗂️ 38 条提示词全景

| 分类 | 数量 | 核心覆盖 |
|---|---:|---|
| **开发高频（1→11）** | 11 | 对齐目标与关键反问 → `/goal` 长任务书 → 补词汇搜解法 → **红绿 TDD 先行** → **外科手术最小改动** → 连错两轮查根因 → **跑通后推倒重写优雅版** → 高风险独立审查 → 交付实证验收 → **防变傻无损换窗** → **任务收口归档** |
| **前端体验（1→4）** | 4 | 先出 3 版设计方案 → 复杂留给系统 8 条体验审查 → 苹果级丝滑动效打磨 → **真浏览器多端与异常态 QA 巡检** |
| **深度重构（1→7）** | 7 | **先判产品价值（留/改/删）** → 倒金字塔工程护栏体检 → 翻 Git 清历史包袱 → 降新人认知成本 → 排查性能回退 → 核心能力 10–100x 基线突破 → 动刀前推演二三阶影响 |
| **调研学习** | 5 | 横纵分析法深度调研 → **陌生代码库线性导读（防幻觉）** → 反向拆解优秀范例 → 双层解释法 → 打破认知盲区（自动兼容有无记忆窗口） |
| **思辨决策** | 8 | 按思考动线排：苏格拉底 6 问 → 第一性原理 → 跨领域借解 → 专家会诊 → 双向钢人论证 → 预演失败（Premortem） → 和 AI 辩论 → 7 天最小实验 |
| **认识自己** | 3 | 深度天赋挖掘、斯坦福人生设计术（三个五年版本）、设计人生的意义 |

### 🩺 推荐实战组合：项目稳态大保健串联路线

项目核心功能跑通、刚切流稳态或连续迭代 2–3 周代码变沉后，可用 **开发高频 2（`/goal` 目标任务书）** 把以下 6 步串成一次高质量集中体检（强制每步独立提交 + 换干净子代理隔离上下文）：

> **前端体验 4（真浏览器多端与极端数据 QA）** → **深度重构 5（先测真实体量基线再优化瓶颈）** → **深度重构 3（清 Git 历史包袱，内嵌重构 7）** → **深度重构 4（拆巨型模块降认知成本，内嵌重构 7）** → **开发高频 8（异模型对抗终审拦二阶回归）** → **开发高频 9（全链路真浏览器 E2E 实证收口）**

---

## 🚀 本地运行与二次定制

所有提示词数据统一维护在 [`data/prompts.js`](./data/prompts.js)，改完一条命令即可校验并本地预览：

```bash
# 1. 克隆仓库
git clone https://github.com/hanzhcn/laohan-prompts.git
cd laohan-prompts

# 2. 一键校验（Schema + 步骤连续性 + 占位符守卫 + JS 语法 + 文档同步 + 本地 HTTP 200 探针）
node scripts/check.mjs

# 3. 本地预览
python3 -m http.server 8765
# 浏览器打开 http://127.0.0.1:8765
```

> 如果想部署到自己的静态主机 / GitHub Pages / Cloudflare Pages / Nginx，直接托管仓库根目录的 `index.html`、`styles.css`、`app.js` 和 `data/prompts.js` 即可，无需任何构建步骤。

---

## 🙏 灵感与致谢

- **Lauren Tan（`@poteto` / `pstack`）**：*Subtract Before You Add*、*Be Empirical*、*Restate My Goals* 与倒金字塔护栏体系
- **Boris Cherny（Claude Code）**：*Scrap this and implement the elegant solution* 跑通后重写优雅版心法
- **Simon Willison**：*Agentic Engineering Patterns*（Red/Green TDD、Linear Walkthroughs 代码线性导读）
- **Andrej Karpathy**：*Simplicity First* 与 *Surgical Changes* 最小改动纪律
- **Anthropic & Dex Horthy（HumanLayer）**：*Effective Context Engineering* 与防 Dumb Zone 干净换窗实践
- **Garry Tan（YC CEO / `gstack`）& Shreyas Doshi**：产品价值拷问、LNO 分级、Complexity Killer 与真浏览器 QA 巡检
- **数字生命卡兹克（`aihot.news/prompts`）**：精选思辨、调研、前端体验与长对话提示词体系

---

## 🌐 更多老韩AI 公开项目 & 开源工具

| 项目 | 入口 | 一句话介绍 |
|---|---|---|
| 🛠️ **laohan-skills 技能包** | [github.com/hanzhcn/laohan-skills](https://github.com/hanzhcn/laohan-skills) | 我自己高频在用的 9 个独立 Agent Skills：30+ 平台视频/正文下载与离线转录、三路技术核验、`/goal` 任务书与短视频创作工具链，与本站提示词天然联动 |
| 🩺 **laohan-skillsdoctor** | [github.com/hanzhcn/laohan-skillsdoctor](https://github.com/hanzhcn/laohan-skillsdoctor) | 本地只读 AI Agent Skills 体检与运行证据仪表盘：自动分类来源、揪出失效断链/插件副本/Git 漂移，并核验宿主真实可见与调用记录 |
| 🌐 **老韩AI 官网** | [laohan.ai](https://laohan.ai) | 「一个 BOT 获客，一个 BOT 成交」—— 数字人公域获客 + 微信私域 7×24 接待跟单落地方案与行业案例 |
| 🤖 **数字人口播智能体** | [a.hanzhenhua.com](https://a.hanzhenhua.com) | 「少一点重复拍摄，多一点爆款复刻」（中科数驱 × 老韩AI）—— 在线数字人口播视频制作平台 |

---

欢迎 Star、Fork 或按你自己的工作流改写 `data/prompts.js`！更多实战分享欢迎访问 [GitHub 主页](https://github.com/hanzhcn) 或抖音搜索「**老韩AI**」。
