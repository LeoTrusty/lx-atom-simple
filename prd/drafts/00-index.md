# Atoms 式 AI 建站工具 — PRD 草稿目录

**文档状态：** `draft`（greenfield；工作区无先验 settled 产品决策）  
**实现切片：** [`../slices/2026/README.md`](../slices/2026/README.md) — v1 发布 · v2 提交 Inbox · v3 密钥/额度/点选  
**当前第一期：** [`../slices/2026/v1-publish-live/`](../slices/2026/v1-publish-live/)  
**产品代号（内部）：** Atoms-like Builder（下文称「本产品」）  
**对标来源：** [Atoms Help Center](https://help.atoms.dev/en)、[atoms.dev](https://atoms.dev/)、[llms-full.txt](https://atoms.dev/llms-full.txt)、Atoms Cloud / Visual Editor / Race Mode 官方介绍  
**本批范围：** 产品 framing + 模块 PRD，**不是** 架构 / 路由 / API / QPS / CI YAML  
**下游 pack：** `cn-frontend-design` · `cn-backend-design` · `cn-agent-design` · `cn-delivery-design`

## 阅读顺序

| 顺序 | 文件 | 用途 |
|------|------|------|
| 1 | `01-product-framing.md` | 总框：问题句、假设、指标、旅程、MVP 切刀、反画像 |
| 2 | `02-workspace-and-projects.md` | 工作区、项目、Home 入口 |
| 3 | `03-multi-agent-runtime.md` | 多 Agent 协作、人闸、会话 |
| 4 | `04-website-generation-and-iteration.md` | 从 brief 生成多页站点并对话迭代 |
| 5 | `05-preview-and-visual-edit.md` | 预览、响应式检查、点选微调 |
| 6 | `06-full-stack-backend.md` | 托管后端：数据、登录、密钥引用 |
| 7 | `07-publish-and-hosting.md` | 预览 ≠ 上线；发布 / 更新 / 公网 URL |
| 8 | `08-connectors-and-secrets.md` | 连接器、密钥、禁止把密钥贴进 Chat |
| 9 | `09-credits-and-trust.md` | 额度、失败可见、安全底线 |
| 10 | `10-behavior-specs-gherkin.md` | 范围内故事的声明式 Feature |
| 11 | `11-roadmap-and-handoff.md` | 路线图触发 + 交给设计 pack 的合同 |

## 对标摘要（Atoms 产品事实，非本产品承诺）

Atoms 把自己定义为 **multi-agent AI business team / full-stack AI product builder**，而不是单页网页生成器。帮助中心与官网反复出现的闭环是：

1. Home 中央提示框描述想法，可附文件/图片，可选 Web / App。
2. 项目内 Chat 与 Agent 协作：规划、生成、改、修。
3. Preview 验收（桌面/手机）；预览里可点选元素做 Design 微调，复杂改动「加入 Chat」。
4. 后端二选一：Atoms Cloud **或** 连接 Supabase，**同一项目不能同时接两者**。
5. Keys 存 Test / Production，Chat 用 `#` 引用名称，**禁止把密钥贴进对话**。
6. Publish 产生稳定公网链接；之后按钮变为 Update。**Preview 不是 live。**
7. Connectors：GitHub、Stripe、GA4 等；写外部数据前可要求确认。
8. 八个具名 Agent（Mike / Emma / Bob / Alex / Iris / Sarah / Adrian / David）。
9. Race Mode、SEO/Ads、自定义域名、代码导出 / GitHub 同步属于完整产品面，本 MVP **具名拒做或降级**（见 `01` 与 `11`）。

本产品 **借鉴该闭环与信任规则**，beachhead 收窄为：**中文独立创业者 / 小团队，用自然语言做出可发布的多页业务网站，并带最小后端（表单落库或登录二选一的薄切片）**。

## 模块依赖（产品层，非系统图）

```text
工作区/项目 ──► 对话 + Agent 编排 ──► 生成/迭代站点
                      │                      │
                      │                      ▼
                      │                 预览 / 点选微调
                      │                      │
                      ├─► 托管后端 / 密钥 ───┤
                      │                      ▼
                      └─► 连接器（写操作人闸）──► 发布 / 更新公网版
额度与信任贯穿全程
```

## 合同自检（本批）

| 环步骤 | 落点 |
|--------|------|
| Clarify | `01` 问题句 + 假设 + 具名 OOS + MVP 2–4 + 旅程空/错/拒 |
| Quantify | `01` 与各模块指标表；无来源标 **初值待测** |
| Compose | 各文件标题带 skill tag |
| Decision / Stress / Pivot / Weakest | `01` 全局 + 模块增量 |
| Gherkin | `10` 内置 Feature |
| Handoff | `11` |

**残壳 settled：** 无先验 settled 文档 → 本批全部 `draft`。
