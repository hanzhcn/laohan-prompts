# ⌘ 老韩 AI 提示词速查（laohan-prompts）

> **在线直接用**：[https://prompt.hanzhenhua.com](https://prompt.hanzhenhua.com) · 备用地址：[https://prompt.ohgugu.top](https://prompt.ohgugu.top)

一个**零依赖、纯静态、打开秒用**的 AI 编程与深度思考提示词速查站。  
精选 **31 条**经过真实工程与决策实战验证的高密度提示词，融合整理自 **Lauren Tan（@poteto / `pstack`）**、**Garry Tan（YC CEO / `gstack`）**、**Shreyas Doshi**、**数字生命卡兹克（`aihot.news/prompts`）** 与老韩日常 AI 工程工作流。

---

## ✨ 为什么做这个站

平时写代码、做产品、改前端或做决策时，最容易踩的坑不是模型不够强，而是**随手一句太宽泛**（比如只说“帮我审核下”“优化一下”），结果模型要么泛泛吹捧，要么局部打补丁、越改越重。

这个速查站把高频场景固化成 **31 张可即拿即用的高杠杆提示词卡片**：

- **顺序清晰，不用瞎翻**：`开发高频（1→9）`、`深度重构（1→4）`、`前端体验（1→3）` 用专属底色 + 大号步骤角标，顺着流程一步步复制即可。
- **一键复制 + 填空弹窗**：纯复制点一下直接进剪贴板；遇到带 `【占位符】` 的模板，点「填空复制」实时预览替换后再复制，不打断心流。
- **极速本地体验**：零外部 CDN、零框架构建、零后端数据库，纯原生 HTML / CSS / JS，内置全文搜索（快捷键 `/`、`Esc`）、星标收藏（`localStorage`）与深浅色主题切换。

---

## 🗂️ 31 条提示词全景

| 分类 | 数量 | 核心覆盖 |
|---|---:|---|
| **开发高频（1→9）** | 9 | 开工对齐与质疑前提 → `/goal` 长任务书 → 补词汇找最优解 → 100x 不打补丁 → 连错两轮查根因 → 高风险实证审查 → 交付实证验收 → 倒金字塔体检 → **产品价值与设计全盘体检（留/改/删）** |
| **深度重构（1→4）** | 4 | 翻 Git 清历史包袱 → 降新人认知成本 → 排查性能回退 → 动刀前推演二三阶影响 |
| **前端体验（1→3）** | 3 | 先出 3 版设计方案 → 复杂留给系统 8 条体验审查 → 苹果级丝滑动效打磨 |
| **调研学习** | 4 | 横纵分析法深度调研 → 反向拆解优秀范例 → 双层解释法（小白/专业） → 最近发展区打破认知盲区 |
| **思辨决策** | 8 | 预演失败（Premortem）、7 天最小实验、双向钢人论证、第一性原理、苏格拉底 6 问、专家会诊、跨领域借解、和 AI 辩论 |
| **认识自己** | 3 | 深度天赋挖掘、斯坦福人生设计术（三个五年版本）、设计人生的意义 |

---

## 🚀 本地运行与二次定制

所有提示词数据统一维护在 [`data/prompts.js`](./data/prompts.js)，改完一条命令即可校验并本地预览：

```bash
# 1. 克隆仓库
git clone https://github.com/hanzhcn/laohan-prompts.git
cd laohan-prompts

# 2. 一键校验（Schema + JS 语法 + 本地 HTTP 200 探针）
node scripts/check.mjs

# 3. 本地预览
python3 -m http.server 8765
# 浏览器打开 http://127.0.0.1:8765
```

> 如果想部署到自己的静态主机 / GitHub Pages / Cloudflare Pages / Nginx，直接托管仓库根目录的 `index.html`、`styles.css`、`app.js` 和 `data/prompts.js` 即可，无需任何构建步骤。

---

## 🙏 灵感与致谢

- **Lauren Tan（`@poteto`）**：*Subtract Before You Add*、*Be Empirical*、*Restate My Goals* 等 AI 工程纪律
- **Garry Tan（YC CEO / `gstack`）** & **Shreyas Doshi**：产品价值拷问、LNO 分级与 Complexity Killer 减法思路
- **数字生命卡兹克（`aihot.news/prompts`）**：精选思辨、调研、前端体验与长对话提示词体系

---

欢迎 Star、Fork 或按你自己的工作流改写 `data/prompts.js`！
