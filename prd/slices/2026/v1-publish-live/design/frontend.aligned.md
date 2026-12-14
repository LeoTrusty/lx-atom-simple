# Frontend aligned · v1-publish-live

**status:** `aligned`（相对 `frontend.md` draft；**不**替代 draft）  
**align:** `.lx/iter/2026.12.1/v1-publish-live/align/` · confirm 2026-12-14  
**evidence:** `frontend/`（bind role）

---

## 决策锁（相对 draft Pass-1）

| ID | 对人结论 | 实现态（AS-IS） |
|----|----------|----------------|
| D1 | **keep** | 路由 `/login` `/` `/p/:id` 已有；live 不在 App 树 |
| D2 | **keep** | 左 Chat / 右 Preview 布局已有；无点选 |
| D3 | **keep** 目标；**change** 实现 | QueryClient 壳有；须接 server cache，禁镜像 `live` |
| D4 | **keep** 目标；**change** 实现 | `studioBootstrap` facade 有；页面须真正 loader-join |
| D5 | **keep** 目标；**change** 实现 | Chat 仍 stub；须接 per-task SSE（AI SDK Data Stream）；`taskGet` 仅兜底 |
| D6 | **keep** 目标；**change** 实现 | `gatePhase` 类型有；须人闸 UI + `gate=` + reconciling |
| D7 | **keep** cookie 传递；**change** 会话门 | `credentials: "include"` 有；须 `meGet` / 已登录 redirect / 写鉴权 |
| D8 | **keep** 目标；**change** 实现 | 独立 `PREVIEW_ORIGIN` 有；须加 iframe `sandbox` |
| D9 | **keep** | 单 Next App，无微前端 |
| D10 | **add** | capabilities / kill 展示位未落 |
| D11 | **keep** | 魔法链登录 UI 已接 `POST /auth/magic-link` |
| D12 | **add** | 预览站「本期不保存」契约/注入点未落（属预览源，非 App 路由） |

---

## Catalog / islands（接受的缺口）

**add：** `meGet`、`projectCreate`、`messagesList`、`generateStart`、`iterateStart`、`taskStop`、`taskStream`、`taskGet`、`publishStart`、`publishJobGet`、auth consume/logout、rename、preview/live 回退。

**change：** `projectsList` / `studioBootstrap` 从 facade 接到页面；home-brief / home-projects / studio-chat / studio-preview / shell 从占位到 hooks。

**add islands：** `studio-publish`、`gate-dialog`。

---

## 非目标

- 不覆盖 `frontend.md` draft  
- 不在本文件升格协议面；实现以 backend catalog 为准  
- C 面 OpenAPI：**UNVERIFIABLE**（本仓未对）
