# impl-spec · v1-publish-live

| 字段 | 值 |
|------|-----|
| iteration | `2026.12.1` |
| change_id | `v1-publish-live` |
| handoff gate | **`ready-impl`** |
| product SoT | `prd/slices/2026/v1-publish-live/README.md` · `handoff.md` · `rules/features.md` |
| design SoT | `design/{frontend,backend,agent}.md` + **`*.aligned.md`（对齐后约束）** |
| align | `.lx/iter/2026.12.1/v1-publish-live/align/` |
| Map | `docs/MAP.md` 目前**无行**；下列 flow-id 来自 handoff，锚点待 Build 写点 A 补 |

---

## Router（`cn-ai-dev-change-router`）

| 项 | 内容 |
|----|------|
| Primary type | **iterate** |
| Secondary | 无（align 已旁路完成，不并入本 Spec 做功） |
| Recipe after prefix | Phase-0 capability-map → impl-spec（本文件）→（下）task-slice → impl-loop → verify → review |
| Human-gate density | Medium：AC/人闸不可逆；Spec 批准后再 Build |
| Escalation | 产品模糊 → 已有 handoff，无需 `cn-product-design`；架构已有 design+aligned，无需再 Compose |

**Named OOS（≥3）：** 见 `meta.md`（C4、Vault/OAuth、点选、账本、独立 BFF/Kafka/全站 WS、强制 OpenAPI 升格、覆盖 draft）。

**Surface split：** FE App（`frontend/app`）· BE Nest（`backend`）· Agent 包（`packages/agent`）· 预览/live hosting（`backend` hosting + `frontend/preview` 若触达）。缺独立 OpenAPI skill 产物 = **gap**（`change_c`），不代写百科。

---

## Project context R0（`cn-ai-dev-project-context`）

| Role | 状态 |
|------|------|
| Constitution | `AGENTS.md` 存在（薄 standing）；本 Spec **不**改 Constitution |
| Map | `docs/MAP.md` 空表 — **stale/empty**；禁止用愿望填锚点；Build 后写点 A |
| Status | `STATUS.md`：SSE/blob/agent 骨架已建；Auth/项目/入队/Worker→agent 未做 — **retain 事实** |
| History | 无强制 ADR 本轮；硬决策已在 design+aligned |

**拟定 beachhead Flows（登记义务，非已有锚点）：**

| flow-id | Surfaces（kind） |
|---------|------------------|
| `flow-generate-preview` | route `/` · `/p/:id`；api generate/studio/events；job build-worker；invariant Preview≠Live |
| `flow-iterate-preview` | route Studio；api iterate/stop/events；job build-worker；overlay 构建中条 |
| `flow-publish-live` | modal/overlay 人闸；api publish + publish-job；job publish-worker；route live 子域（外源） |

**本 context pass 非目标：** 不重写 AGENTS；不伪造 Map 锚点。

---

## Autonomy contract（`cn-ai-dev-autonomy-contract`）

| Dimension | 本 change |
|-----------|-----------|
| Human-gate count | Spec 批准（本文件）· 不可逆公网动作（运行时 Owner）· Review 后 merge |
| Retry cap | 2 |
| Evidence level | local → review |
| Blast-radius | multi-package / service |
| Review level | L2（应用端↔BE↔Worker 第二路径） |
| Irreversible list | `POST …/publish` intent=publish\|update\|unpublish（改 live 指针 / 公网可见性） |
| Stop-after | **Spec**（默认）；用户显式 `/lx-build` 才续 |
| Write-point plan | Spec：**none**；Verify PASS 后 **A**（触达 Flow Map）；Review **B** Status |
| Read plan | R0 本文件；R1 N/A（刚 align）；R2/R3/R4 在 Build/Verify/Review |

`auto_ship: forbidden` · Author 自 PASS 禁止 · `WAITING` ≠ 验收。

---

## Phase 0 — Capability map

| module-id | responsibility | depends-on |
|-----------|----------------|------------|
| `auth-workspace` | 魔法链会话、默认工作区、项目列表/创建/重命名、角色 | — |
| `studio-shell` | studio loader-join、Chat/Preview 壳、SSE 客户端、messages、capabilities | `auth-workspace` |
| `build-runtime` | 入队+单槽、SKIP LOCKED、Worker、`@atoms/agent`、blob、preview 指针、事件扇出、停止 | `studio-shell` |
| `publish-live` | Owner 人闸 API、publish job、live 指针、preview/live hosting | `build-runtime`（须 preview.ready） |

**Build order：** `auth-workspace` → `studio-shell` → `build-runtime` → `publish-live`  
（对齐切片 README 实现顺序 1→4；对外「第一期完成」= 四模块都可验收。）

---

## ASSUMPTIONS

| # | 假设 | 若不成立 |
|---|------|----------|
| A1 | 登录 = 魔法链（handoff 临时；非 blocking） | 只换 auth 模块，不翻 Preview≠Live |
| A2 | 单区域；App+Worker 可同部署单元；一期可进程内事件总线 | 多实例再升 Redis pub/sub（design 已写） |
| A3 | 站点 = 静态多页；无用户站服务端 | 另开 sandbox execute（本期 OOS） |
| A4 | Agent 选型：`FilesystemBackend`+`virtualMode` 可接受（aligned 澄清） | 再迁 StateBackend，工具 allowlist 不变 |
| A5 | 契约工程 SoT = design App catalog + Prisma；正式 OpenAPI 可后置 `change_c` | 若强制合同机检，先补 OpenAPI 再宣称跨仓 SoT |
| A6 | 内测可不接完整 CDN；live origin + `SITES_HOST_SUFFIX` 可验收「未登录打开」 | H1 外发体验差再上 Pull CDN |

---

## Capability restatement

登录后的可编辑成员能用自然语言生成并对话迭代**可预览**多页静态站；Owner 经人闸把某一预览 revision **晋升**到稳定平台子域；未登录访客能打开 live；预览永远不能被标成已上线。

**Goal（solution-light）：** 打通 C1–C3 + 护栏（Preview≠Live、人闸、单主任务），支撑测 H1。  
**flow-ids：** `flow-generate-preview` · `flow-iterate-preview` · `flow-publish-live`

---

## In scope / Out of scope

### In scope

- `auth-workspace`：魔法链 start/consume/logout、`/me`、当前工作区项目 CRUD 子集、角色拒绝  
- `studio-shell`：`GET …/studio` join、messages、Chat SSE、Preview iframe（sandbox+独立 origin）、构建中诚实条、kill capabilities 位  
- `build-runtime`：generate/iterate/stop、PG 队列 SKIP LOCKED、单槽、Worker→agent、≥2 html 收据才 preview.ready、事件总线、硬顶/kill  
- `publish-live`：Owner publish/update/unpublish + job 查询、失败不切指针、live 匿名可读、取消公开后 App 不显示已上线  
- Agent：钉死 excludedTools（`execute`/`task`/`delete`）、强制 commit 收据、无 publish 工具  

### Out of scope（具名）

见 `meta.md`；另：**不**把 landscape-brief 的「2s 轮询」当 SoT（以 D5/B3b SSE 为准）。

**V2 deferred：** C4 Inbox — 等 `v2-visitor-submit`；点选/Vault — `v3-trust-floor`。

---

## Acceptance criteria

每条：intent + success + verification。绑定 US / Scenario。

### AC-1 · 会话与工作区（module `auth-workspace`）

- **Intent：** 一种登录进入默认工作区并可管理本区项目。  
- **Success：** 魔法链 consume 后 HttpOnly 会话；`GET /me` 与 `GET /workspaces/current/projects` 仅本区；editor+ 可 `POST` 创建项目；只读不能 generate。  
- **Verify：** API/集成测 cookie 会话；手工 Login→Home；403 于 viewer generate。  
- **Refs：** US 背景；D7/D11；B7。

### AC-2 · Studio bootstrap 与壳（module `studio-shell`）

- **Intent：** Studio 一 RTT 拿到 project/task/preview/live；Chat+Preview 分栏；预览隔离。  
- **Success：** `GET /projects/:id/studio` 返回 join；iframe 指向 preview origin 且带 `sandbox`；无成功预览时为空态非假站。  
- **Verify：** 契约测 studio DTO；FE 路由 `/p/:id` 手工；缺 sandbox = fail。  
- **Refs：** D2/D4/D8；B1。

### AC-3 · 生成合格预览（`flow-generate-preview` · C1 · US-1）

- **Intent：** 完整三要素 brief → 可预览 ≥2 页；缺要素最多 3 次填空仍缺则不生成；失败保留 brief。  
- **Success：** S1.1：`preview.status=ready`、`page_count≥2`、live 指针不变；S1.2：无假 ready；S1.3：brief 仍在+可重试原因；S1.4/硬顶：`rejected`/`KILL`/`BUSY`，不建默默空转任务。  
- **Verify：** Worker 集成（可 stub 模型）断言收据与指针；API 测 clarify/kill；手工 J1。  
- **Refs：** US-1 S1.1–S1.4；A6；B3/B5/B10。

### AC-4 · 对话迭代与诚实构建中（`flow-iterate-preview` · C2 · US-2）

- **Intent：** 已有预览时对话改站；构建中不假装已生效；只读拒绝；单主任务。  
- **Success：** S2.1 新 preview revision 或可观测差异且 live 不变；S2.2 构建中条强制；S2.3 viewer 403；第二主任务 `TASK_BUSY`；Stop → `stopping`→终态且不提交半成品。  
- **Verify：** 单槽约束/部分 unique；SSE 或兜底 `taskGet` 相位；手工迭代+停止。  
- **Refs：** US-2；D5/D6 composer；B3b。

### AC-5 · Chat 流式（`studio-shell` + `build-runtime`）

- **Intent：** 构建中逐字/计划/工具收据经 per-task SSE；非全站 WS；断线可重连同 `taskId`。  
- **Success：** `GET …/tasks/:taskId/events` 鉴权 reader；Worker 扇出；`messages` 仍为刷新权威；无 task 时不假连接。  
- **Verify：** SSE 集成（至少终态+一条增量）；FE 接 AI SDK Data Stream 或等价；确认无 WS Gateway。  
- **Refs：** D5；B3b；aligned FE/BE。

### AC-6 · 发布人闸与 Preview≠Live（`flow-publish-live` · C3 · US-3/4/6）

- **Intent：** 仅 Owner 确认后改公网；超时/拒绝不执行；失败保持旧 live；预览改动显示未上线更改。  
- **Success：** S3.1 稳定 `publicUrl`、未登录可开；S3.2 非 Owner 403；S3.3/S4.3 失败不切指针；S4.1 `hasUnpublishedChanges`；S6.1 拒/超时公网不变；FE FSM 含 `reconciling`、禁止超时再双发。  
- **Verify：** publish job 状态机测；指针事务测；FE 人闸状态机单测或组件测；手工 J3。  
- **Refs：** US-3/4/6；D6；B5/B6。

### AC-7 · Agent 边界（module `build-runtime` / `packages/agent`）

- **Intent：** 单实现者；无 publish/`execute`/`task`/`delete`；完成以宿主收据为准。  
- **Success：** `createImplementer` 排除违禁工具；`invoke` 成功后未过收据不得 `preview.ready`；无工具可改 `live_*`。  
- **Verify：** 包级断言 excludedTools；commit 测 ≥2 html；静态/集成证明 Worker 不 UPDATE live。  
- **Refs：** A1–A6 aligned 澄清；agent.md。

### AC-8 · 表单诚实（护栏 · D12）

- **Intent：** 预览站表单不得假装已保存。  
- **Success：** 提交路径展示「本期不保存」或 mailto；App 无「已收到」成功 toast。  
- **Verify：** 构建清单/注入约定检查或预览夹具手工；无 submissions 表。  
- **Refs：** README J4；D12；handoff。

---

## Capability constraints

| 域 | 约束 | 类 |
|----|------|-----|
| Invariants | Preview≠Live；同时每项目至多一 running/stopping；非 Owner 不改 live；Agent 无 publish 凭证 | fixed |
| Trust | 会话 cookie；预览独立 origin；站点 HTML 不可信；CSRF 或 Origin 校验 mutation | fixed |
| Data ownership | 指针与任务在 Postgres；站点 blob 不可变前缀；checkpointer ≠ 产品真相 | fixed |
| States | task：`idle\|running\|stopping\|succeeded\|failed\|rejected`；preview：`none\|ready\|failed`；live：`never\|public\|unpublished`；人闸 FSM 见 FE design | fixed |
| Rollout | 实现顺序 1→4；对外完成=含 publish | fixed |
| Failure | 租约到期→failed、旧预览保留；发布失败不切指针；生成 fail closed on limiter 挂 | fixed |
| Agent tools | 显式排除 `execute`/`task`/`delete`；允许 FilesystemBackend+virtualMode | fixed（aligned） |
| OpenAPI 升格 | 本期可不阻塞实现 | open → `change_c` |

---

## Always / Ask-first / Never

| | |
|--|--|
| **Always** | 单测/集成能跑的 AC 先自动化；指针与单槽用 DB 约束；SSE 鉴权；excludedTools 启动可检 |
| **Ask-first** | 改 Preview≠Live / 人闸语义；引入 Redis/Kafka；换登录方式；把 Worker 拆到另一平台 |
| **Never** | Agent 调 publish；超时当批准；乐观改 `live.status`；覆盖 design draft；静默降类型/跳过测当绿；全站 WS；自动上线 |

---

## Contract touchpoints

| SoT | 用途 |
|-----|------|
| `design/frontend.md` §6 catalog + `frontend.aligned.md` | App 边 ops |
| `design/backend.md` §3–§5 + `backend.aligned.md` | 行为、表、队列、指针 |
| `design/agent.md` + `agent.aligned.md` | 工具与收据 |
| `backend/prisma/schema.prisma` | 持久化真源（须补 idempotency_keys + 单槽 partial unique） |

**Contract Matrix（抽样）：**

| SoT 断言 | evidence id（计划） |
|----------|-------------------|
| generate 只返回 taskId | `test:api-generate-accept` |
| ≥2 html 才 preview.ready | `test:commit-receipt` / worker 集成 |
| publish 失败不切 live | `test:publish-pointer` |
| SSE 无未鉴权泄露 | `test:sse-auth` |
| excludedTools 含 delete | `test:agent-tool-exclusions` |

正式 OpenAPI：**gap / change_c** — 不三源并列当真理。

---

## Open questions

| 问题 | Owner | Blocking? | 临时 |
|------|-------|-----------|------|
| 预览 cookie vs 签名 URL | 工程 | 否 | 签名 URL（backend open Q） |
| 内测是否上 CDN | 工程 | 否 | origin 可先过 AC-6「未登录打开」 |
| 模型具体型号 | 工程 | 否 | 实现时钉；金样过后再换 |
| bind 是否加 `agent` role | 工程 | 否 | aligned 已接受 out-of-bind 记录 |

无 blocking 产品题 → **不** `needs-product`。

---

## Evidence class

| 阶段 | class |
|------|--------|
| Build / Verify | **local**（命令+exit；缺环境标 UNVERIFIABLE） |
| Review | 独立 L2 |
| Ship | 非本 Spec；`auto_ship: forbidden` |

---

## Handoff gate

**`ready-impl`** — 产品 handoff 锁定；design+aligned 可弯实现；AC 可测；无 blocking open Q。

下一入口：**`lx-build`**（task-slice → impl-loop）。  
本文件批准前不要宣称 `built` / `ready-for-PR`。
