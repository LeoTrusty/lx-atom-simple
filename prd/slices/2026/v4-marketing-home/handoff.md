# Handoff — v4-marketing-home

**Target packs：** `cn-frontend-design`（主）· `cn-delivery-design`（静态/营销面发布与回滚）  
**前端设计稿：** [`design/frontend.md`](./design/frontend.md)（`status: draft`）· [`design/frontend.aligned.md`](./design/frontend.aligned.md)（align 已 Apply）  
**不**主调：`cn-backend-design`（本期无新营销接口）、`cn-agent-design`（无新 Agent 能力）。

v1 锁定的 Preview≠Live / 发布人闸 **不因官网改写**。本文件只加品牌门面。

## Locked

| 项 | 内容 |
|----|------|
| 问题 | 外人需在进 Studio 前看懂产品并找到下一步 |
| 本期能力 | C1 裁剪首页 · C2 进 Studio · C3 薄 About+页脚 |
| 旅程 | J1–J3 含空错拒 |
| **新接口** | **不开发**；列表/新闻静态或省略 |
| 对标 | 借 IA（`prd/drafts/ui`），不承诺文案/数字/视觉照搬 |
| Feature | `rules/features.md` US-M1, M2, M3 |
| 主假设 | **H-M1**（进 Studio 行为） |
| 顶栏 | 极简；无对标 mega-menu |
| **样式栈** | **[shadcn Blocks](https://ui.shadcn.com/blocks)** 拼装 C1–C3；与现有 `components/ui` / Radix / CVA **同族** |
| **CSS** | **Tailwind CSS v4**（允许为营销面升级；Studio 同仓跟随，避免双 Tailwind） |
| **Hero 输入** | **保留输入框**；提交后跳到现有编程入口，**不**在营销页直接生成 |
| **跳转目标** | 现仓 `frontend/app`：**`/`（Home 创作页，已有 brief 输入与生成）**；先复用现页，**不做过渡页/过渡动效设计** |
| **文案携带** | 营销框内容带入 `/` 的 brief（query 或已有 `briefDraft` store）；空提交不跳或就地提示 |
| **不做** | 整页第三方模板整仓替换；Tailwind Plus / Framer / Webflow / GWD；营销页内嵌完整 Studio |

## 开放问题

| 问题 | Owner | Blocking? | 临时假设 |
|------|-------|-----------|----------|
| 未登录时：先 `/login?redirect=/` 还是先到 `/` 再点生成报错 | 产品 | 否 | **先到 `/` 并带上 brief**（与现页行为一致）；登录门仍由现页/生成链路处理 |
| 信任墙用数字还是 Logo | 设计/产品 | 否 | 择一，勿堆满 |
| 官网宿主：同域 path vs 独立站 | 交付 | 否 | 同仓 path 最省（如 `/` 变营销、创作迁 `/home` 等 **实现细节交 frontend**；产品只锁「营销框 → 现创作页」） |
| H-M1 埋点事件名 | 数据 | 否（弱阻塞裁决） | CTA/提交跳转 + 到达创作页 |
| 选哪几个具体 Block 变体 | 前端 | 否 | Hero（含输入）+ Logo/Stats + Feature + FAQ + CTA + Footer |

## Non-goals（沉默不算）

禁止本期做：营销 BFF/Discover 自研 API、CMS、计费真源、Enterprise 询价后台、八 Agent 墙、解决方案/提示词全树、多语言产品化、把测试页留作对外首页、**另起一套与 shadcn 无关的视觉框架**、**整模板 fork 替换 monorepo UI**、**营销→创作之间的过渡页/过渡动效**、在品牌首页内直接跑生成。

设计不得把问题改写成「必须先建完整 DTCG/Style Dictionary 流水线才能上首页」——本期用 shadcn/CSS 变量主题即可。

## flow-id

| id | 旅程 |
|----|------|
| `flow-marketing-home` | J1 |
| `flow-enter-studio` | J1 / C2 |
| `flow-marketing-about` | J2 |
