# Align drift · reconcile

| 字段 | 值 |
|------|-----|
| iteration | `2026.12.1` |
| change-id | `v1-publish-live` |
| mode | `reconcile` |
| claim source | `prd/slices/2026/v1-publish-live/design/`（`frontend.md` · `backend.md` · `agent.md`；**draft 只读**） |
| evidence_roles (bind) | `frontend` → `frontend/` · `backend` → `backend/` |
| bind 缺口 | **无 `agent` role**；`packages/agent` 证据记为 out-of-bind（Apply 不写代码） |
| as-of | 2026-12-14 |
| STATUS 对照 | deps + SSE/blob/agent 骨架；Auth/项目/入队/Worker→agent 仍未做 |

**总判：** 三份 design 决策锁（D*/B*/A*）与仓库**方向一致**，多数主张应 **keep**。AS-IS 多为脚手架；可运行闭环（会话、catalog 变异、SKIP LOCKED 取 job、Worker 调 agent、Owner publish）大面积 **add/change**。本步**不**改 design 草稿、**不**写 `alignment/`。

---

## Bind / 写回提醒

- writeback allowlist：`${prd_root}/alignment/**`；design 源 → Apply 时写**同级** `.aligned.md`（及可选 sibling drift），**禁止**覆盖 `design/*.md`。
- `align.bind.md` `topics` 全注释；本次按用户点名的 design 目录扫主张。
- 建议后续补 role：`agent: packages/agent`（须人改 bind，本步不写）。

---

## Frontend · `design/frontend.md` × `frontend/`

| claim | evidence | op |
|-------|----------|-----|
| D1 路由 `/login` `/` `/p/:id`；live 非 App 树 | `frontend/app/src/app/{login/page,page,p/[projectId]/page}.tsx`；无 live 路由 | **keep** |
| D2 Studio 左 Chat / 右 Preview iframe；无点选 | `p/[projectId]/page.tsx` 双栏 + `StudioChat` + iframe | **keep** |
| D3 server cache 权威；client 仅草稿/相位 | 有 `QueryClient` Provider；**无** `useQuery`/`useMutation`；Zustand 持草稿 | **change**（接 cache，禁镜像 live） |
| D4 `studioBootstrap` loader-join | `api/client.ts` 声明；页面未调用 | **change** |
| D5 Chat SSE（AI SDK Data Stream）；`taskGet` 兜底；无全站 WS | Chat 用 `stub-adapter` 本地 runtime；无 EventSource/SSE | **change** |
| D6 发布人闸 FSM + `gate=` | `stores/studio-ui.ts` 有 phase 类型；无人闸 UI / URL | **change** |
| D7 HttpOnly cookie；写走服务端鉴权 | `credentials: "include"`；无 `meGet` / Edge 门 / login redirect | **keep**（传 cookie）+ **change**（会话门） |
| D8 iframe sandbox + 独立预览 origin | `PREVIEW_ORIGIN` + iframe；**缺** `sandbox=` | **change** |
| D9 模块化单体 Next；无微前端 | 单 `@atoms/app` App Router | **keep** |
| D10 ops kill via capabilities | 源码无 flags/capabilities | **add** |
| D11 魔法链登录 | `login/page.tsx` + `startMagicLink` | **keep** |
| D12 预览表单「本期不保存」 | App src 无实现点（属预览站） | **add**（契约/注入点未落） |
| Catalog：me / create / messages / generate / iterate / stop / stream / taskGet / publish* | 仅 magic-link + facade `projectsList`/`studioBootstrap`；余 missing | **add** |
| Islands：publish / gate-dialog | 发布条占位；无 Dialog | **add** |
| Islands：home-brief / home-projects / studio-chat / studio-preview / shell | 壳与占位有；列表/mutation/SSE/revision 未接 | **change** |

---

## Backend · `design/backend.md` × `backend/`

| claim | evidence | op |
|-------|----------|-----|
| B1 模块化单体；`GET …/studio` 进程内 join；无独立 BFF | Nest `app.module` 模块齐；`StudioService` stub 未 join | **change** |
| B2 Postgres + 对象存储 | Prisma PG；`BlobService` S3/R2（可 stub） | **keep**（层） |
| B3 POST generate 入队+占槽→`taskId`；Worker 分离 | `worker.ts` 入口有；`BuildService` 空；无 generate/iterate 路由 | **add** |
| B3b SSE `…/tasks/:taskId/events` + 进程内总线；无全站 WS | `build.controller` + `TaskEventBus`；无鉴权；Worker 未 publish 事件 | **change** |
| B4 PG `SKIP LOCKED` 队列表 | `Job` 模型有；`queue.service` TODO 空转 | **change** |
| B5 Preview≠Live 双指针 | `projects.preview_revision_id` / `live_revision_id` 列有；无晋升逻辑 | **keep**（模型）+ **change**（行为） |
| B6 Owner publish；Agent 无 publish 凭证 | 无 publish 路由/守卫；backend 未 import agent | **add**；Agent 禁 live_* **UNVERIFIABLE**（无内部路径） |
| B7 会话 cookie；预览凭据；live 匿名 | cookie-parser + Session 表；consume 未实现；Hosting 空 | **change** |
| B8 ULID 应用侧 | `@atoms/shared` `ulid`；业务创建未普遍接线 | **keep** + **change** |
| B9 Live Pull CDN | env `SITES_HOST_SUFFIX`；无 CDN 实现（设计允许配置级） | **keep** |
| B10 inflight 硬顶 / kill | `PlatformLimits` 表有；代码未读 | **change** |
| Catalog：me、create、messages、generate、iterate、stop、task current、preview、publish、publish-jobs、live | 大多 missing；有：magic-link（token 未持久化）、projects 空列表、studio stub、SSE | **add** / **change** |
| §5 `idempotency_keys` | schema **无** | **add** |
| §5 tasks 部分 unique（每项目至多一 running/stopping） | 仅 `(projectId, clientRequestId)` unique | **add** |
| Worker → `@atoms/agent` → blob/指针/扇出 | 依赖声明有；`backend/src` 无 import；队列不分发 | **add** |
| 模块壳 auth/workspace/project/build/publish/hosting/studio | `app.module` 已挂 | **keep**（壳） |

---

## Agent · `design/agent.md` × `packages/agent`（**out-of-bind**）

> bind 无 `agent` role → 下列供人确认；不能单靠 frontend/backend 验满。建议 confirm 注明是否把 `packages/agent` 纳入后续 evidence。

| claim | evidence | op |
|-------|----------|-----|
| A1 单实现者；关 GP；排除 `task` | `createImplementer.ts` `generalPurpose` off + `excludedTools` | **keep**；启动断言 **add** |
| A2 宿主短计划（非第二 Deep Agent） | 包内仅 user message；计划气泡属宿主 | **add**（宿主） |
| A3 虚拟文件工具；无 `execute` | 排除 execute；`FilesystemBackend`+`virtualMode`（非 StateBackend）；工具表隐式库默认 | **change**（钉死 §3 清单 / 排除 `delete`？） |
| A4 无 publish 工具 / 无 interruptOn 发布 | 未注册 publish | **keep** |
| A5 写文件 L3 无逐步 HITL | 无 `interruptOn` | **keep**（包内） |
| A6 宿主收据 ≥2 html + blob + preview 指针 | `commit.ts` 仅计数；`createImplementer` 成功未强制 commit | **change** |
| A7 checkpointer 按 task；产品真相 PG+blob | `MemorySaver` + thread=`taskId`；无 PG 真相写 | **keep**（边界）+ **change**（Worker 接线） |
| A8 无知识库 | 未传 memory/skills/store | **keep** |
| A9 规则优先类型化判断 | 包内无 judgment；仅 system prompt | **add**（宿主） |
| Worker 集成 | 全仓仅包内导出；backend 未调 | **add** |

---

## 跨面张力 / 勿静默翻盘

| 项 | 说明 |
|----|------|
| SSE 已锁 vs 旧 landscape | `.steward/explore/.../landscape-brief.md` 仍写「2s 轮询」；**design D5/B3b 与代码 SSE 骨架为准**，brief 过期不改 claim |
| design `delete` 工具 | agent §3 未列 `delete`；deepagents 默认 filesystem 可能仍暴露 → 主张侧 **change** 或实现 **excludedTools** |
| FilesystemBackend vs StateBackend | agent.md 允许「StateBackend **或** 隔离目录+规则」；现为 virtual FS → 可 **keep** 主张，注明实现选型 |
| C 面协议 | OpenAPI / `protocols/` 未在本仓对齐 → 标 **UNVERIFIABLE** / `change_c`，不写入 B |

---

## 建议 keep 的决策锁（人确认后进 `.aligned.md`）

- FE：D1 D2 D9 D11（及 D5/D6/D8 作为**目标** keep，实现标 gap）
- BE：B1–B10 方向 keep；实现缺口另列
- Agent：A1 A4 A8 已有代码锚；A3/A6/A7 需宿主补齐

## 建议修订 design 的候选（须 confirm 才写 sibling）

1. A3 实现绑定：明确允许 `FilesystemBackend`+`virtualMode` **或** 强制 StateBackend。  
2. §3 工具表：是否显式 `excludedTools: ["delete", …]`。  
3.（可选）bind 增 `agent: packages/agent`。

## 非目标（本 align）

- 不进入 Spec/Build；不改应用代码；不 finalize `changelog/DIFF.md`；不重跑 `cn-*-design` Compose。
