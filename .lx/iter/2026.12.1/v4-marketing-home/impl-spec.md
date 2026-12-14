# impl-spec · v4-marketing-home

| 字段 | 值 |
|------|-----|
| iteration | `2026.12.1` |
| change_id | `v4-marketing-home` |
| handoff gate | **`ready-impl`** |
| product SoT | `prd/slices/2026/v4-marketing-home/README.md` · `handoff.md` · `rules/features.md` |
| design SoT | `design/frontend.md` + **`frontend.aligned.md`** |
| align | `.lx/iter/2026.12.1/v4-marketing-home/align/` |
| Map | `docs/MAP.md` 目前**无行**；flow-id 来自 handoff；锚点待 Verify PASS 写点 A |

---

## Router（`cn-ai-dev-change-router`）

| 项 | 内容 |
|----|------|
| Primary type | **iterate** |
| Secondary | align 已旁路完成，不并入本 Spec 做功 |
| Recipe after prefix | Phase-0 capability-map → impl-spec（本文件）→（下）task-slice → impl-loop → verify → review |
| Human-gate density | Medium：根路径拆分 + TW 升级需回归；Spec 批准后再 Build |
| Escalation | 产品/前端 design+aligned 已齐；**不**再 `cn-product-design` / `cn-frontend-design` Compose |

**Named OOS（≥3）：** 见 `meta.md`。

**Surface split：** 仅 **FE App**（`frontend/app`）。Backend/Agent = **gap 非本 change**（不代答）。缺独立 OpenAPI = N/A（无新业务边）。

**Receives / Owns / Produces（本步）：**

| Step | Receives | Owns | Produces |
|------|----------|------|----------|
| project-context R0 | AGENTS / MAP / STATUS | 读集判定 | 本文件 §Project context |
| autonomy-contract | 默认闸 | stop-after Spec | 本文件 §Autonomy + meta |
| impl-spec | handoff + aligned | AC / 模块序 | **本文件** |

---

## Project context R0（`cn-ai-dev-project-context`）

| Role | 状态 |
|------|------|
| Constitution | `AGENTS.md` 存在；本 Spec **不**改 |
| Map | `docs/MAP.md` 空表 — **empty**；禁止愿望填锚点；Verify 后写点 A |
| Status | `STATUS.md`：v1 Build 列在跑；**无**营销门面事实 — retain |
| History | 硬决策在 `frontend.md` + `frontend.aligned.md` |

**拟定 beachhead Flows（登记义务，非已有锚点）：**

| flow-id | Surfaces（kind） |
|---------|------------------|
| `flow-marketing-home` | route `/`（营销 Blocks）；overlay 无 |
| `flow-enter-studio` | route-state：Hero 提交 → navigate；route `/home`（创作迁码）；client `briefDraft` + 可选 sessionStorage |
| `flow-marketing-about` | route `/about` |

**Ledger（既有指令）：** AGENTS standing **retain**；本 change 不写 Constitution。

**本 context pass 非目标：** 不重写 AGENTS；不伪造 Map 锚点。

---

## Autonomy contract（`cn-ai-dev-autonomy-contract`）

| Dimension | 本 change |
|-----------|-----------|
| Human-gate count | Spec 批准（本文件）· Review 后 merge |
| Retry cap | 2 |
| Evidence level | local → review |
| Blast-radius | single package 为主（`frontend/app`）；TW 升级可触共享样式 |
| Review level | L1–L2（路由回归 + 与 v1 `/home` 创作行为） |
| Irreversible list | **无**公网 publish；根路径变更属部署可逆但须验收书签 |
| Stop-after | **Spec**；用户显式 `/lx-build` 才续 |
| Write-point plan | Spec：**none**；Verify PASS 后 **A**（三 flow Map 行）；Review **B** Status 一行 |
| Read plan | R0 本文件；R1 已 align；R2/R3/R4 在 Build/Verify/Review |

`auto_ship: forbidden` · Author 自 PASS 禁止 · `WAITING` ≠ 验收。

---

## Phase 0 — Capability map

| module-id | responsibility | depends-on |
|-----------|----------------|------------|
| `tw-ui-foundation` | Tailwind **v4** 升级；补齐官网所需 shadcn/`components/ui`（Accordion 等）；主题 CSS 变量可续 | — |
| `create-home-route` | 现 `app/page.tsx` **迁至** `/home`；创作行为不回退；挂载时可读 sessionStorage 补 `briefDraft` | `tw-ui-foundation` |
| `marketing-home` | `/` 营销页：MarketingLayout + Blocks 裁剪截面 + **Hero 输入提交**（store + push `/home`；空不跳） | `create-home-route` |
| `marketing-about` | `/about` 静态薄关于 + 页脚链 | `marketing-home`（共享 Layout） |

**Build order：** `tw-ui-foundation` → `create-home-route` → `marketing-home` → `marketing-about`  

（先迁创作再占 `/`，避免根路径空窗；对外「官网可聊」= 四模块可验收，D10 flag 可选。）

---

## ASSUMPTIONS

| # | 假设 | 若不成立 |
|---|------|----------|
| A1 | TW v4 可在本仓一次升完且 Studio 仍可 build | 按 aligned：回退 v3 + 抄 Blocks 结构；不翻「用 Blocks」目标 |
| A2 | 创作迁 `/home` 后，v1 进行中的链接可改文档/加短时提示；不强制 301 永久 | 若须兼容旧书签，加 `/`→`/home` 仅对「已登录且无营销」——**Ask-first** |
| A3 | brief 默认不进 query；同标签页 store 足够 | 跨设备恢复需求出现再开深链 |
| A4 | 营销文案静态内联/MDX 均可；不对标数字做承诺 | 法务改文案，不改路由 |
| A5 | 埋点至少能手工验 Hero 提交与到达 `/home`；完整分析可后接 | H-M1 裁决弱 → Open Q |

---

## Capability restatement

公开访客在品牌首页看懂产品，在 Hero 输入非空想法后进入**现有**创作页（实现路径 **`/home`**）继续生成；营销面无新后端接口。

**Goal（solution-light）：** 落地 C1–C3 + 护栏（无过渡页、无营销生成 IO、诚实导航），支撑测 H-M1。  
**flow-ids：** `flow-marketing-home` · `flow-enter-studio` · `flow-marketing-about`

---

## In scope / Out of scope

### In scope

- `tw-ui-foundation`：TW v4 + 所需 shadcn 组件与营销主题变量  
- `create-home-route`：`/home` = 现创作页迁码；sessionStorage 补 brief；生成/登录行为对齐迁前 `/`  
- `marketing-home`：`/` Blocks 裁剪首页；Hero 非空→`setBriefDraft`+`push('/home')`；空提交就地提示；极简顶栏；无 mega-menu  
- `marketing-about`：`/about` 静态；页脚「关于我们」  
- 营销路由与 Studio **分包**意识（勿把 assistant-ui 打进 `/` 首包）  
- （文档 follow-up，非码）产品 README/handoff 措辞「`/` 创作」→「`/home`」——见 Open Q；**不**阻塞 `ready-impl`

### Out of scope（具名）

见 `meta.md`；另：**不**实现 Discover 列表、定价支付、D10 以外的 flags 平台。

**V2 deferred：** 列表 API / CMS — 契约稳定或自建数据源后再开切片；过渡引导页 — H-M1 归因后再议。

---

## Acceptance criteria

每条：intent + success + verification。绑定 US / aligned。

### AC-1 · 基础栈（module `tw-ui-foundation`）

- **Intent：** 同仓 Tailwind v4 + 官网所需 UI 原语，与现有 `Button`/Radix 同族。  
- **Success：** `frontend/app` 在 v4 配置下 `pnpm build`（或约定脚本）通过；`components/ui` 至少具备 Hero/FAQ 所需控件（如 Accordion）；无第二套 Tailwind 运行时。  
- **Verify：** 本地 build exit 0；抽查 `@theme`/CSS 变量入口存在。  
- **Refs：** aligned D4；产品样式锁。

### AC-2 · 创作页迁址（module `create-home-route` · `flow-enter-studio`）

- **Intent：** 现创作体验迁到 `/home`，行为不回退。  
- **Success：** 打开 `/home` 可见原 brief 区与生成/项目列表能力（与迁前 `/` 同等）；`briefDraft` 仍驱动提交；未登录生成错态仍可见。  
- **Verify：** 手工 `/home` 走一趟创建或登录提示；回归「迁前 `/` 关键路径不再承载创作主 UI」。  
- **Refs：** aligned D1/D6；US-M2 S-M2.3。

### AC-3 · 营销首页可理解（module `marketing-home` · `flow-marketing-home` · US-M1）

- **Intent：** `/` 为裁剪品牌首页，替换「根=创作」对外印象。  
- **Success：** S-M1.1 有一句话主张 + Hero 输入与提交；S-M1.2 有能力感知与轻量信任（数字或 Logo 择一）；S-M1.3 无动态列表时不假加载成功；顶栏无模板/发现伪装入口。  
- **Verify：** 手工打开 `/`；无登录亦可；检查网络无营销业务 API。  
- **Refs：** US-M1；aligned D5/D7/D8。

### AC-4 · Hero 带 brief 进创作（module `marketing-home` · `flow-enter-studio` · US-M2）

- **Intent：** 非空输入提交后进入 `/home` 且 brief 可见同一文案；空不假装进入。  
- **Success：** S-M2.1 store（+可选 sessionStorage）写入后 `location` 为 `/home` 且 textarea/草稿等于提交文；S-M2.2 空提交留在 `/` 或就地提示；S-M2.3 **无**过渡路由；营销 DOM **无** generate 请求。  
- **Verify：** 手工提交；DevTools 确认无 `projectCreate`/`generateStart` 自 `/`；刷新 `/home` 时若用了 sessionStorage 则 brief 仍可恢复一次。  
- **Refs：** US-M2；aligned D2/D3/澄清 2–3。

### AC-5 · 薄 About 与诚实页脚（module `marketing-about` · US-M3）

- **Intent：** 页脚到达关于我们；未做能力不装门。  
- **Success：** S-M3.1 `/about` 静态说明可读；S-M3.2 顶栏/页脚仅本期链接。  
- **Verify：** 手工页脚跳转；无新闻假列表。  
- **Refs：** US-M3；aligned D7。

### AC-6 · 护栏与分包（横切）

- **Intent：** 营销首包不含 Studio 重依赖；作品展示不暗示访客生产域已发布。  
- **Success：** `/` 路由分析无明显 `@assistant-ui` 主路径打入（或预算说明）；展示文案可区分「示例」vs 用户 live。  
- **Verify：** bundle/analyzer 或 import 边界 code review；文案抽查。  
- **Refs：** FE design §7；产品 Guardrail。

---

## Capability constraints

| 域 | 约束 | 类 |
|----|------|-----|
| Invariants | `/`≠创作主 UI；营销禁 generate IO；无过渡页；未做导航项不出现 | fixed |
| Trust | brief 仅自有 origin store/storage；营销无用户 HTML sink | fixed |
| Data ownership | 营销无 server cache 实体；创作远程仍 v1 | fixed |
| States | 营销提交相位 idle/editing/invalid/handoff（client only） | fixed |
| Rollout | Build order 上表；D10 可选 | fixed |
| Failure | TW 升级失败 → v3 抄结构（产品 Pivot）；brief 丢失 → 用户可在 `/home` 重填 | fixed |
| Flags | D10 非权限 | arch preference |

---

## Always / Ask-first / Never

| | |
|--|--|
| **Always** | 先迁 `/home` 再占 `/`；AC-4 手工验 brief；营销网片面无生成调用 |
| **Ask-first** | 已登录访问 `/` 是否自动踢 `/home`；引入第三方分析 SDK；TW 升级策略大改（monorepo 其它包） |
| **Never** | 营销页调用 `projectCreate`/`generateStart`；默认把长 brief 放 query；装 mega-menu/模板发现假门；覆盖 design draft；静默降 build/跳过测当绿 |

---

## Contract touchpoints

| SoT | 用途 |
|-----|------|
| `design/frontend.md` + `frontend.aligned.md` | 路由 / 交接 / 0 API / Blocks |
| `rules/features.md` US-M1/M2/M3 | 行为 AC |
| 现 `frontend/app/src/app/page.tsx` + `stores/studio-ui.ts` | 迁码行为基线 |
| v1 `frontend.aligned.md` | 跨切片：根路径曾为创作 — 实现时处理张力，**不**改 v1 文件于本 change 除非另批 |

**Contract Matrix（抽样）：**

| SoT 断言 | evidence id（计划） |
|----------|-------------------|
| `/` 无 generate 调用 | `test:marketing-no-generate` 或手工+HAR |
| 非空 Hero → `/home` + 同文 brief | `test:hero-handoff` 或手工脚本 |
| `/home` 仍可走登录/生成错态 | 手工回归 / 既有 FE 测若有 |
| TW v4 build 绿 | `pnpm --filter @atoms/app build` |

---

## Open questions

| 问题 | Owner | Blocking? | 临时 |
|------|-------|-----------|------|
| 产品 README/handoff 措辞改为 `/home` | 产品 | **否** | aligned 已锁实现路径；Spec 不改产品稿 |
| H-M1 埋点事件名 / 分析供应商 | 数据 | 否 | 先手工计提交与到达 |
| 已登录访 `/` 是否提示「前往工作台」 | 产品 | 否 | 不自动踢；顶栏可链 `/home` |
| TW v4 升级是否一次改 monorepo 其它包 | 工程 | 否 | 本 change 以 `@atoms/app` 为界 |

无 blocking → **不** `needs-product` / `needs-arch`。

---

## Evidence class

| 阶段 | class |
|------|--------|
| Build / Verify | **local** |
| Review | 独立（建议 L2 看路由回归） |
| Ship | 非本 Spec；`auto_ship: forbidden` |

---

## Handoff gate

**`ready-impl`** — 产品 + frontend design/aligned 可弯实现；AC 可测；无 blocking open Q。

下一入口：**`lx-build`**（task-slice → impl-loop）。  
本文件批准前不要宣称 `built` / `ready-for-PR`。
