# 前端设计 — v1-publish-live

**status:** `draft`  
**slice-id:** `v1-publish-live`  
**pack:** `cn-frontend-design`  
**product SoT:** 本切片 `README.md` · `rules/features.md` · `handoff.md`  
**不升格为协议面。** 实现以后端契约为准；本文约束产品内 **App**（工作区 / 项目 / Chat / 预览壳 / 发布人闸）。生成站点的公网页是另一源，不走本 App 的路由树。

---

## Pass-1 决策锁 · `cn-frontend-design`

开放式两遍 Compose：下列行在 Pass-2 **默认锁定**。未写 trigger 不得静默翻盘。

| ID | Decision | 锁定理由（Clarify/Quantify） | Change it when… |
|----|----------|-----------------------------|-----------------|
| D1 | 嵌套布局：`/login` 公开；`/` Home；`/p/:projectId` Studio；生成站 live 在**平台子域**（非本 App 路径） | 少屏、可深链项目；Preview ≠ Live | 需要可分享的「仅预览」公网短链且与子域冲突 |
| D2 | Studio 左 Chat / 右 Preview（iframe 隔离源）；点选编辑 **不做** | 切片锁定；桌面/窄屏预览仍做 | v3 点选切片启动 |
| D3 | 远程权威在 server cache；client 只持草稿、人闸相位、viewport、composer | 预览/live/任务可被 Agent 改 | 出现必须离线可编的产品需求 |
| D4 | 首屏多资源：**Studio bootstrap 一次 loader-join**（project + task + preview + live）；BFF 独立服务 skip | 关 RTT；避免 4 GET 瀑布 | 首屏 API p95 超预算或 DTO 按客户端分叉 |
| D5 | 构建中 Chat **SSE 流式直出**（AI SDK Data Stream）；**不做**全站 websocket 平台。`taskGet` 仅作重连/兜底；发布 job 仍短轮询 | 要看逐字与计划气泡；单项目单流 | SSE 代理打满或需多 tab 同步广播 → 再评估专用推送 |
| D6 | 发布/更新/取消公开：client **人闸 FSM**（含 timeout→reconciling）；域状态只信 API | US-6；禁止超时再点导致双发 | 后端提供同步强一致且超时永不模糊 |
| D7 | 会话：HttpOnly cookie；Edge 乐观门 + **所有写操作服务端鉴权** | 角色 Deny 不能靠藏按钮 | 需第三方 OAuth 连接器（v3） |
| D8 | 生成预览 iframe：`sandbox` + 独立预览 origin；App 不 `innerHTML` 站点产物 | XSS；用户站点不可信 | 必须同 origin 才能点选（v3 再开洞并重做 CSP） |
| D9 | 模块化单体 + 按路由拆包；不做微前端 | 1 小队、3 旅程 | 两队发布互相阻塞且域已稳定 |
| D10 | Flags 仅 ops kill（生成过载）；**不是** Owner 权限 | 权限在 API | 需要对外灰度发布 UI |
| D11 | 登录一种、选快的：**魔法链**（无密码页） | handoff 开放且非 blocking | 邮件送达差导致激活失败率高 |
| D12 | J4 表单：预览里可画；App **禁止**把提交画成已保存 | C4 OOS | `v2-visitor-submit` 切片开工 |

---

## 1. Clarify — 范围与假设 · `cn-fe-requirements-scoping`

**一句话：** 独立创业者（登录、默认一工作区）用自然语言生成可预览多页 Web 站，在同一项目对话改一刀，经 Owner 人闸发布到稳定平台子域；未登录外人能打开 live 首页。

### 假设

| # | 假设 | 若不成立 |
|---|------|----------|
| A1 | 主设备：笔记本浏览器；Studio 不以手机当主编辑面（预览可切窄屏） | 重做信息架构与 Chat 叠层 |
| A2 | 中文 UI；站点文案跟 brief 语言 | 路由加 locale |
| A3 | 同时一个主构建；协调者只出短计划 + 发布闸 | 多任务队列 UI |
| A4 | 一种登录（魔法链）；默认一工作区；角色 Owner / 可编辑 / 只读 | 工作区切换器产品化 |
| A5 | 预览 URL 需登录或短时预览 cookie；live 匿名可读 | 「客户不登录看预览」→ 预览令牌产品 |
| A6 | 无设计稿：行为 AC 优先，视觉跟随对标壳（中央 brief、左右分栏） | 视觉轨另开 intake |

### 具名 out-of-scope（本期）

1. C4 提交 Inbox / 托管库（表单可渲染，提交必须「本期不保存」）  
2. 密钥库、`#` 引用、连接器 OAuth  
3. 点选改样式 / Select element  
4. 额度账本与充值（失败文案「暂时无法生成」即可）  
5. 自定义域、Git 导出、Stripe、Race、SEO/Ads 产品、模板市场、原生 App、多工作区产品化、私密站点密码门  

### MVP 能力（仅 3，对应 C1–C3）

| ID | 用户可观察 |
|----|------------|
| C1 | ≥2 页可导航预览；能看出给谁 / 做什么 / 下一步；不标成已上线 |
| C2 | 对话改同一项目；构建中不能假装已生效；只读不能改 |
| C3 | Publish / Update / 取消公开；稳定子域；失败保持上一公网版 |

**屏幕（少）：** Login · Home（列表+中央 brief）· Studio（Chat + Preview + 发布条）· Live 站点（外源，本设计只约定跳转与徽章语义）· 人闸对话框（Studio 上 overlay，不单独路由）。

### 旅程 × 空 / 错 / 拒

| 旅程 | 屏幕 | Empty | Error | Deny |
|------|------|-------|-------|------|
| 登录 | Login | 未登录：魔法链表单 | 链接失效/过期：重发 | 已登录访问 `/login` → 回 Home |
| J1 生成 `flow-generate-preview` | Home → Studio | 无项目：中央 brief；缺三要素：最多 3 次填空仍缺则不生成 | 失败保留 brief + 可重试原因；无空白成功预览 | 非 Web、违禁、非编辑者、平台拒开工 |
| J2 迭代 `flow-iterate-preview` | Studio | 还没有预览：引导先生成，iframe 空态非假站 | 「任务没跑完」vs「跑完预览没变」分文案 | 只读：composer 禁用 |
| J3 发布 `flow-publish-live` | Studio 发布条 | 从未发布：主按钮 Publish，无公网 URL | 失败不把预览标 live；保持未发布或上一生产版 | 非 Owner；无成功预览不得开闸 |
| 外人打开 live | 平台子域 | N/A | 5xx：访客不可用说明；创建者在 App 见失败 | 已取消公开：410/下线页 |
| J4 提交 | 预览内表单 | N/A | 提交点击 → **明确未保存**（mailto 可选） | 禁止成功 toast「已收到」 |

---

## 2. Quantify — UX 预算 · `cn-fe-ux-budget`

**设备/网络假设：** 办公桌面、≈20 Mbps、中端笔记本；Studio 为认证应用（非营销 LCP 竞赛）。CWV 用域默认门，**不静默收紧**。

| Budget | Gate | 适用范围 | 迫使 | 出处 |
|--------|------|----------|------|------|
| LCP p75 | ≤ 2.5s | Login、Home 首屏、Studio **壳**（非 iframe 内站点） | 壳 SSR 或轻 CSR；LCP 勿 lazy | 域默认 |
| INP p75 | ≤ 200ms | composer 输入、发布确认、停止任务 | 键入状态局部；人闸不卡主线程 | 域默认 |
| CLS p75 | ≤ 0.1 | 预览区、任务条、骨架 | iframe 预留高宽；状态条固定槽 | 域默认 |
| Critical route JS | ≤ 200–300 KB gz | Home / Studio 路由 | 按路由拆；预览 iframe 不进主包 | 域默认 |
| Preconnect | ≤ 2–4 | App API + 预览 origin | 禁止喷预览 CDN 全家桶 | 域默认 |
| Key API p95 | ≤ 800 ms **初值待测** | `studio-bootstrap`、`POST generate` 受理（非生成完成） | 超则拆/加 BFF | 假设 |
| 生成/迭代 **完成** | 产品等待，非 LCP | 用户可停；进行中预览标「构建中」 | 流结束 + 终态 | 产品 |
| Chat SSE | 单项目单连接；断线可重连同 `taskId` **初值待测** | Studio 打开且 task running/stopping | 禁止全站 WS；禁止无界重连风暴 | 假设 |
| 任务兜底轮询 | 5–10s **仅**流断开或 SSE 不可用时；停则停 | 单项目单 observer | 正常路径不靠 2s 轮询拿正文 | 假设 |
| 填空轮 | ≤ 3 | J1 | 第 4 次不生成 | PRD |
| 人闸超时 | 未批 = 不执行（建议 UI 120s 后视为放弃、任务保持待批） **初值待测** | 发布类 | reconciling 不重开可点 Publish | US-6 |
| 列表页大小 | Home 项目 ≤ 50 无分页 **初值待测** | 单工作区 | 中位 >20 再分页 | 草稿 02 |

**RTT 故事（首屏）：** Home = session cookie + **1** `GET /projects`。Studio = session + **1** `GET …/studio-bootstrap`（join project/task/preview/live）。Chat 历史 `GET …/messages` **不挡**壳 LCP（并行、可后到）。**禁止**客户端串行 4 个 domain GET 还宣称 LCP 过关。BFF 独立进程 = skip。

---

## 3. 路由与布局 · `cn-fe-routing` + `cn-fe-architecture-diagram`

### 路由表

| Path | Auth | 角色 | 布局 | 备注 |
|------|------|------|------|------|
| `/login` | public | — | 裸 | 已登录 redirect `/`；`returnTo` **仅同 origin 相对路径 allowlist** |
| `/` | session | 成员 | AppShell | Home：工作区名 + 列表 + brief |
| `/p/:projectId` | session | 能读该项目 | AppShell + Studio | 规范实体页 |
| `/p/:projectId?gate=publish\|update\|unpublish` | 同上 | Owner 才有意义 | overlay | 可刷新恢复对话框；非 Owner 忽略 query |
| 预览 origin `/r/:previewId/…` | 预览凭据 | — | 生成站 | **不是** App Router 子树 |
| live `{slug}.<platform-host>/…` | 无 | 匿名 | 生成站 | 取消公开后不可当活站 |

只读深链 Studio：**可进**，composer/发布隐藏或禁用（Deny 文案）。无权限：整页 Deny，不是空白 Home。

**Query（可分享）：** `gate=` 人闸种类。  
**不进 URL：** composer 草稿、iframe 滚动、填空轮次（会话内）。

**Layout 树：** Root（session hydrate，不阻塞公开 login）→ AppShell（顶栏：工作区名、用户、退出；**不**拉项目详情）→ Home outlet **或** Studio outlet。壳与详情 loader **并行**，禁止 root 等 bootstrap。

滚动：文档级默认浏览器恢复；Studio 双栏各自容器 → 预览 iframe 内不管；Chat 列表手动记住是否钉住底部。

```mermaid
flowchart TB
  Login["/login"]
  Shell["AppShell"]
  Home["/ Home"]
  Studio["/p/:id Studio"]
  Prev["preview origin iframe"]
  Live["platform subdomain"]
  Login -->|session| Shell
  Shell --> Home
  Shell --> Studio
  Studio --> Prev
  Studio -.->|Publish 成功后外开| Live
```

---

## 4. 视图组合 / feature islands · `cn-fe-view-composition`

按**能力切片**，不按「所有表单组件」。

| Island | 变更一起 | 数据/错误停在 | 首屏 |
|--------|----------|---------------|------|
| `shell-chrome` | 工作区名、账号 | `me` 失败 → 全局重登条 | eager |
| `home-brief` | 中央 brief、填空最多 3 | 生成 mutation | eager（空列表 LCP） |
| `home-projects` | 列表、打开、重命名 | 列表 query | eager |
| `studio-chat` | 消息、计划短句、停止、SSE 流式气泡 | messages + task + stream | 壳 eager；历史可后到；进行中走 SSE |
| `studio-preview` | iframe、桌面/窄屏、刷新、外开、构建中遮罩 | preview 元数据；iframe 自己的错 | 预留框 eager；src 有 revision 再挂 |
| `studio-publish` | 预览≠live 徽章、未上线更改、Publish/Update/取消公开 | live 快照 + 人闸 | eager 条；对话框 lazy |
| `gate-dialog` | 确认/拒绝/超时 | 不持 live 实体 | lazy-mount |

**不做：** 点选层、模板市场、额度数字、工作区切换添加。  
**规则之三：** Home brief 与 Studio composer 允许暂时重复 textarea；第三次相同行为再抽。

预览区 **预留宽高**（CLS）。构建中：旧 iframe 可仍显示上一成功预览，但 **强制**「构建尚未完成 · 本次改动未生效」条（S2.2）。无成功构建：空态，禁止骨架假装站点。

---

## 5. 状态归属 · `cn-fe-client-state` + `cn-fe-server-state`

### 三分

| 面 | 内容 | 刷新后 |
|----|------|--------|
| **URL** | `projectId`；`gate` | 恢复实体与人闸种类 |
| **Client** | brief/composer 草稿；填空计数；preview viewport；chat sticky-bottom；**interactionPhase** | 草稿：Home brief 保留至成功创建项目（localStorage 可、无密钥）；composer 不跨项目 |
| **Server cache** | me、workspace、project、messages、task、preview、live | 权威；可过期 |

**禁止：** 把 `previewHtml`、项目列表、`live.status` 镜像进 Zustand「方便全局」。Client 只存 `projectId` / `previewRevisionId`（id），实体从 cache 读。

### 域状态（server 快照，≠ 交互相位）

| 字段 | 含义 |
|------|------|
| `project.kind` | 仅 `web` |
| `preview.status` | `none \| ready \| failed` + `revisionId` |
| `task.status` | `idle \| running \| stopping \| succeeded \| failed \| rejected` |
| `live.status` | `never \| public \| unpublished` + `revisionId` + `publicUrl` |
| `live.hasUnpublishedChanges` | 预览 revision ≠ live revision（服务端算） |
| `membership.role` | `owner \| editor \| viewer` |

`availableActions`（显示 Publish 等）= 快照 × 角色 **仅 UX**；API 再拒。

### 新鲜度

| Family | staleTime | refetch | gc |
|--------|-----------|---------|-----|
| `me` / membership | 5 min | focus | 会话 |
| `projects` list | 30s | 创建/重命名后 invalidate | |
| `studio-bootstrap` | 0–10s **初值待测** | 任务终态后 invalidate；窗口 focus 若 `task.running` | |
| `messages` | 历史用 query；running 时 **SSE 增量**合并进 cache，终态再 `messagesList` 对齐 | 勿与 bootstrap 重复打爆 | 裁最近 N 条 |
| `preview` / `live` | 随 bootstrap；mutation 成功 `setQueryData`；流终态 invalidate | 禁止乐观改 `live.status` | |

### 人闸交互 FSM（client，≠ `live.status`）· `cn-fe-client-state`

适用于 Publish / Update / Unpublish（US-6）。**超时不得回到可双击的 idle。**

| State | Event | Next | UI |
|-------|-------|------|-----|
| `idle` | 点 Publish/Update/取消公开（Owner 且前置满足） | `confirming` | 对话框；URL `gate=` |
| `confirming` | 确认 | `submitting` | 按钮禁用 |
| `confirming` | 拒绝 / 关 | `idle` | 公网不变 |
| `confirming` | 超时未批 | `idle` + 服务端不执行 | 公网不变；预览可新 |
| `submitting` | 2xx 终态成功 | `idle` | 清 `gate`；invalidate live |
| `submitting` | 4xx/5xx 明确失败 | `idle` | 错误可行动；**live 快照保持** |
| `submitting` | 请求超时/丢响应 | `reconciling` | 轮询 job；**禁止**再点同一闸 |
| `reconciling` | GET job success | `idle` | 同成功 |
| `reconciling` | GET job failed / 仍无 | `idle` | 按失败文案；可再开闸 |

生成/迭代 **不是**钱路径：`composerPhase: idle \| submitting \| denied`。进行中新主任务 → 拒绝（S6.3），不是排队。Stop → `task.status=stopping` 直到服务端 idle。

---

## 6. 接口交互层 / 数据获取 · `cn-fe-data-fetching` + `cn-fe-server-state`

**Facade：** 仅 `api/` 可拼 path、cookie、DTO→domain。Views 只观察 cache + 调 hooks。  
**BFF：** skip（无独立聚合服务）。**首屏 RTT：** `loader-join` `studioBootstrap`。  
**重试：** GET 有界；POST 构建/发布 **不**自动重试；发布用 idempotency-key。  
**4xx 不重试。** key 变则 abort。

### A. Edge API catalog

path 为 **App 边** 逻辑契约（实现可改前缀）；kind 含 join。

| op id | Method + path | kind | request (wire) | response (wire) | auth | notes |
|-------|---------------|------|----------------|-----------------|------|-------|
| `authStart` | `POST /auth/magic-link` | mutation | `{ email }` | `{ ok }` | public | 不泄露用户是否存在的差异文案 **初值待测** |
| `authConsume` | `POST /auth/magic-link/consume` | mutation | `{ token }` | `Set-Cookie` + `{ me }` | public | |
| `authLogout` | `POST /auth/logout` | mutation | — | `204` | session | |
| `meGet` | `GET /me` | query | — | `{ userId, email }` | session | |
| `projectsList` | `GET /workspaces/current/projects` | query | — | `{ items: ProjectListItem[] }` | member | 仅当前工作区 |
| `projectCreate` | `POST /workspaces/current/projects` | mutation | `{ brief }` | `{ projectId }` | editor+ | 可与首次生成合并 |
| `projectRename` | `PATCH /projects/:id` | mutation | `{ name }` | `{ project }` | editor+ | |
| `studioBootstrap` | `GET /projects/:id/studio` | **loader-join** | — | `{ project, membership, currentTask, preview, live }` | reader | **聚合** domain：project, task, preview, live |
| `messagesList` | `GET /projects/:id/messages` | query | `{ cursor? }` | `{ items, nextCursor? }` | reader | 不进 LCP join；刷新权威 |
| `generateStart` | `POST /projects/:id/generate` | mutation | `{ brief, clientRequestId }` | `{ taskId }` \| 4xx 填空/违禁/拒开工 | editor+ | 受理后立刻开 SSE；不开始会默默停的任务 |
| `iterateStart` | `POST /projects/:id/iterate` | mutation | `{ message, clientRequestId }` | `{ taskId }` \| 409 已有主任务 | editor+ | S6.3；同上开流 |
| `taskStop` | `POST /projects/:id/tasks/current/stop` | mutation | — | `{ task }` | editor+ | 流侧应收到 cancel/终态 |
| `taskStream` | `GET /projects/:id/tasks/:taskId/events`（或等价 SSE） | **stream** | — | AI SDK Data Stream / `text/event-stream`：token、计划短句、工具收据、task 相位 | reader | 单项目单连接；断线可重连 |
| `taskGet` | `GET /projects/:id/tasks/current` | query | — | `{ task, clarifyPrompt? }` | reader | **兜底/重连**；非主路径拿正文 |
| `previewMetaGet` | `GET /projects/:id/preview` | query | — | `{ status, revisionId, previewUrl }` | reader | 通常被 join 覆盖 |
| `publishStart` | `POST /projects/:id/publish` | mutation | `{ intent: publish\|update\|unpublish, idempotencyKey }` | `{ jobId }` | **owner** | 人闸已确认后才调 |
| `publishJobGet` | `GET /projects/:id/publish-jobs/:jobId` | query | — | `{ status, live?, error? }` | owner | reconciling |
| `liveGet` | `GET /projects/:id/live` | query | — | `{ status, publicUrl, revisionId, hasUnpublishedChanges }` | reader | join 覆盖 |

生成站点资源、托管上传：**不在 App catalog**（Agent/后端）。访客打开 live：**无 App 调用**。

### B. Interaction map

| UI / 系统意图 | key | kind | op | enabled | stale / refetch | onSuccess | UI SoT |
|---------------|-----|------|----|---------|-----------------|-----------|--------|
| 进 App | `['me']` | query | `meGet` | 非 login | 5min; focus | — | cache `me` |
| 发魔法链 | `['auth','magic']` | mutation | `authStart` | 有 email | — | 提示查邮箱 | 无实体 |
| 消费链 | 同上 | mutation | `authConsume` | 有 token | — | `set me`；invalidate projects | cookie |
| Home 列表 | `['projects']` | query | `projectsList` | 已登录 | 30s | — | cache list |
| Home 空态发 brief | `['projects','create']` | mutation | `projectCreate` 然后 `generateStart` | editor && brief 过闸 | — | invalidate `projects`；navigate `/p/:id` | 草稿仍 client 直到 create 成功 |
| Studio 首屏 | `['studio', projectId]` | query | `studioBootstrap` | 有 id | 短；task running 则停用 bootstrap 暴打，改 `taskGet` | hydrate 初值 | **join 快照** |
| Chat 历史 | `['messages', projectId]` | query | `messagesList` | 有 id | 任务终态 invalidate | hydrate 气泡 | cache messages |
| 生成 | `['task', projectId, 'start']` | mutation | `generateStart` | editor && !task.running | 不自动 retry | set task；**开 `taskStream`**；invalidate studio | task 域状态 |
| 迭代 | 同上 iterate | mutation | `iterateStart` | 同上 && preview.ready | 409 → 文案单任务 | 同：开流 | 同 |
| Chat 流式 | `['task', projectId, 'stream', taskId]` | stream | `taskStream` | running/stopping 且有 taskId | 单连接；断线有界重连 | 合并气泡；终态 invalidate studio+messages+preview | assistant-ui + AI SDK |
| 任务兜底 | `['task', projectId]` | query | `taskGet` | 流失败或未知相位 | interval 5–10s **仅兜底**；停则停 | 终态同流 | task |
| 停止 | `['task','stop']` | mutation | `taskStop` | running | — | set stopping；流应结束 | task |
| 刷新预览框 | 派生 `preview.previewUrl` | — | 无 HTTP 到 App（iframe reload） | preview.ready | — | — | preview 元数据 |
| 开人闸 | URL `gate` | client | — | owner && 前置 | — | — | FSM |
| 确认发布类 | `['publish', projectId]` | mutation | `publishStart` | FSM submitting | **无自动 retry** | 改 poll job | job |
| 调和发布 | `['publishJob', projectId, jobId]` | query | `publishJobGet` | reconciling | 1s 有界 | 成功 set live；invalidate studio | live 仅来自响应 |
| 重命名 | `['projects','rename']` | mutation | `projectRename` | editor | — | patch list + studio.project | project |

**孤儿接口：** catalog 每 op 至少一行（`previewMetaGet`/`liveGet` 为 join 回退/调试，Studio 默认不单独打）。

---

## 7. 渲染 / 包体 · `cn-fe-rendering-perf`

| 杠杆 | 本期用法 |
|------|----------|
| 路由拆包 | `login` / `home` / `studio` / `gate-dialog` |
| 状态下沉 | composer 键入 **不得**进 AppShell store |
| iframe | 站点 JS 与 App 隔离；不虚拟化站点 DOM |
| 列表 | Home 项目数默认小，不虚拟化 |
| LCP | Home：brief 输入或标题在 HTML/首绘；Studio：发布条+分栏几何，**不要**把 iframe 当 LCP |
| 动效 | compositor；`prefers-reduced-motion` |

---

## 8. 错误 / 空 / 降级 · `cn-fe-error-ux`

| 区域 | 关键? | 呈现 | 恢复 |
|------|-------|------|------|
| Home 列表 | 是 | 空：中央 brief（S8.2）；错：保留 brief + 重试 | 只读：无发送 |
| 填空 | 是 | 内联最多 3；仍缺：不生成 | 改 brief |
| 拒开工/违禁 | 是 | 页级/对话框说明；**不**起任务 | 换描述或等 |
| Chat 任务中 | 是 | 进度；预览条「未生效」 | 停止 |
| 任务成功但预览无变化 | 是 | 明确错误，可重试 | 非成功绿勾 |
| Preview iframe 崩 | 次 | 岛内错误 + 「让 Agent 修」预填 | 不影响发布条 |
| 发布失败 | 是 | 内联+可行动原因；徽章仍未上线/旧 live | 禁止 toast-only |
| 只读改/非 Owner 发布 | 是 | blocking Deny + 找谁 | 仍可看预览 |
| 离线 | 否 | 顶栏；写操作禁用 | 不装 SW 冒充可离线 |
| 表单提交 v1 | 是 | 「本期不保存」 | mailto 可选 |

骨架：Home 列表、Chat 消息。**无成功预览不用站点骨架。** 可选岛（iframe）Error boundary；壳失败不卸发布条。

---

## 9. 无障碍 · `cn-fe-a11y`

- 键盘走通：Login → brief 发送 → Studio composer → 停止 → 打开人闸 → 确认/Esc。  
- 人闸：焦点陷阱、关闭回触发钮、`role="dialog"`。  
- 任务/发布状态：`aria-live="polite"`（进行中勿刷屏）。  
- iframe：`title` 含「预览，非已发布」。  
- 错误不只靠颜色。  
- 本期单 locale、LTR；拷贝进文案表以便 v 以后。

---

## 10. 安全 / 信任边界 · `cn-fe-web-security`

| 边界 | 规则 |
|------|------|
| 鉴权 | 藏按钮 ≠ 授权；generate/iterate/publish 服务端查角色 |
| 发布 | 无人闸批准的 Agent 不得调 publish |
| Cookie | `Secure` `HttpOnly` `SameSite=Lax`（同站 App） |
| CSRF | cookie 会话：mutation 要 CSRF 头或 SameSite+自定义头；实现择一写进后端 |
| 密钥 | 无 `VITE_`/`NEXT_PUBLIC_` 私钥；无 Chat 收密钥功能 |
| XSS | App 文本节点；站点只进 iframe；`sandbox="allow-scripts allow-forms allow-same-origin"` **仅预览 origin**（与 App 不同站） |
| CSP | App：严格 CSP nonce/hash；Report-Only→enforce。预览 origin 单独宽松策略，**不要**把站点 CSP 套 App |
| HTML | 不 `dangerouslySetInnerHTML` Agent markdown 除非消毒；默认纯文本+有限 markdown |
| returnTo | 仅 `/` 与 `/p/:id` |
| CORS | 不当事权 |

访客 live 站：公开默认；取消公开后 App 不得仍显示「已上线」。缓存延迟可文案说明（**初值待测**）。

---

## 11. 可观测 · `cn-fe-observability`

| 信号 | 用途 |
|------|------|
| RUM LCP/INP/CLS by route 模板 `/`、`/p/:id`、`/login` | 预算 |
| JS error + **release SHA**；source map 私有 | 回归 |
| Journey：`generate_submitted` / `generate_preview_ready` / `iterate_visible_change` / `publish_gate_confirmed` / `publish_succeeded` / `publish_failed` | H1 领先：有效迭代、外发（live 打开不在 App RUM，由托管侧或像素 **初值待测**） |
| 标签 | `route` 模板；禁止 raw URL、email、brief 全文 |

告警：**初值待测**。内测：error 率相对上一 release 上升则人工回滚。Owner：工程值班（未设则文档写「未排班」）。

不记：brief 原文、魔法链 token、cookie。

---

## 12. Flags · `cn-fe-feature-flags`

| Flag | 类 | 默认（失败） | 评测 | 不是 |
|------|----|--------------|------|------|
| `kill.generate` | ops kill | **关生成（fail closed）** | 服务端 | 额度权限 |
| `kill.publish` | ops kill | fail closed | 服务端 | Owner 检查 |

无实验旗。Kill 只停入口；已 running 任务另策（后端）。展示用 bootstrap 的 `capabilities` 位，**再靠 API 拒绝**。remove-by：过载事件结束后 14 天删或转配置。

---

## 13. 缓存边界 / 10× · `cn-fe-scaling-evolution`

**当前梯：** 单应用 + 目录按 island + 路由拆包。  
**不预做：** 微前端、多 zone。

| 层 | 用法 | 谁失效 |
|----|------|--------|
| 指纹静态资源 | App JS/CSS | 构建 URL |
| CDN HTML | **仅**公开 live 站点；**禁止** CDN 缓存带 cookie 的 App HTML | 托管/发布 job |
| App server-state | 上表 keys | mutation / SSE 关 / 兜底轮询停 |
| SW | **不做** | — |

10× 项目数 → Home 分页。10× 同时任务 → 仍单任务/项目，不改前端队列除非产品改。团队第二发布列车 → 再考虑 package 拆 `preview-iframe`。

---

## 14. Trade-offs · `cn-frontend-design`

| Decision | Solves | Worsens | Change it when… |
|----------|--------|---------|-----------------|
| D1 嵌套 `/` + `/p/:id`；live 外源 | 深链项目；Preview≠Live 物理分离 | 两套 host 心智 | 必须同域 cookie 预览外开且安全可接受 |
| D2 iframe 隔离、无点选 | XSS 面小；切片 OOS | 空间微调只能靠说话 | v3 点选 |
| D4 studio loader-join，BFF skip | 一 RTT 关预算 | App 边耦合四资源 | p95 超或移动端要瘦 DTO |
| D5 Chat SSE 流式 | 逐字与计划气泡；仍无全站 WS | 代理/长连接运维；断线要重连 | 连接配额打满或要跨设备同步广播 |
| D6 人闸 FSM + reconciling | 丢响应不双发；超时≠批准 | 多相位要测 | 发布变同步且永不超时 |
| D7 cookie + 服务端鉴权 | 只读/Owner 真拒绝 | CSRF 要做 | 改 Bearer SPA 则重做存储与 XSS |
| D8 预览独立 origin | 站点脚本碰不到 App | 预览认证要预览 cookie/token | 点选要同 DOM |
| D9 模块化单体 | 最快交付 C1–C3 | 以后拆岛成本 | 发布队列互锁 |
| D11 魔法链 | 快、无密码页 | 邮件延迟 | 激活失败主导流失 |
| D12 表单未保存诚实 | 不假 Inbox | 站点「下一步」弱 | v2 切片 |
| 乐观更新 **不用** 于 live | 防预览标成已上线 | 发布按钮要等 | 从未发生误标且用户嫌慢 |

---

## 15. Stress — 故障与降级 · `cn-frontend-design` + `cn-fe-error-ux` + `cn-fe-web-security`

| # | 故障 | 缓解 | 恢复 |
|---|------|------|------|
| 1 | 生成 API 5xx | 保留 brief；原因+重试；无假预览 | 用户重试；不自动 POST 风暴 |
| 2 | 任务 running 但 SSE 断 / 兜底轮询失败 | 保持「构建中」；标明状态可能旧；停止仍可用（失败则说明未知） | 重连 `taskStream`；仍失败则 `taskGet` |
| 3 | 任务 succeeded、iframe 仍旧 | S2.2 变体：视为错误，不绿勾「已生效」 | 重试 iterate / 硬刷新 previewUrl cache-bust |
| 4 | 发布超时 | FSM `reconciling`；禁用闸 | job 终态；失败则旧 live |
| 5 | 发布 403 非 Owner | Deny；live 不变 | 找 Owner |
| 6 | 只读 POST iterate | 403；composer 已禁用仍可能被造请求 | 预览只读 |
| 7 | 第二主任务 | 409；不排队 | 停或等 |
| 8 | iframe 站点 XSS | 源隔离 + sandbox；App CSP | 杀预览 origin |
| 9 | `returnTo` 钓鱼 | allowlist | — |
| 10 | `kill.generate` | 拒开工文案「暂时无法生成」 | 关 flag |
| 11 | 取消公开后 CDN 仍旧页 | 文案延迟 **初值待测**；App 已显示未公开 | TTL/purge 属托管 |
| 12 | 会话过期中途 | 全局重登；草稿仍 local；**不**静默重放 publish | 登录回 `returnTo` |

---

## 16. Pivot — 触发与重画范围 · `cn-frontend-design`

1. **若** 邮件魔法链激活失败率高 → **只重画** Login（改密码/OAuth）；Studio/发布不动。  
2. **若** `studioBootstrap` p95 持续 > 预算 → **只重画** catalog 为独立 BFF 或拆 messages（已拆）再拆 live；路由 IA 不动。  
3. **若** 「客户不登录看预览」挡住 H1 → **只重画** 预览凭据/只读短链；live 公开模型不动。  
4. **若** SSE 连接配额打满或跨区代理不稳 → **只重画** 传输（降级纯轮询或加边缘推送）；人闸 FSM 与 Preview≠Live 不动。  
5. **若** v2 提交落库开工 → **只重画** 表单提交路径与 Inbox 岛；禁止改 Preview≠Live 规则。  
6. **若** v3 点选 → **只重画** 预览 origin 与 CSP/sandbox（可能破 D8）；Chat 合同仍在。  
7. **若** 丢项目工单（多工作区）→ **只重画** Shell 工作区切换；Studio 状态机不动。

---

## Weakest point · `cn-frontend-design`

**诚实短板：** H1 要「7 日内把公网链接发出去」，但生成完成时间不在 LCP 预算内、表单下一步被 D12 故意做假成功禁止——用户可能觉得站「能看不能用」，发布意愿与预览合格打架；其次才是 SSE 长连接稳定性与魔法链邮件。

---

## Skills composed · `cn-frontend-design`

`cn-fe-requirements-scoping` · `cn-fe-ux-budget` · `cn-fe-routing` · `cn-fe-view-composition` · `cn-fe-client-state` · `cn-fe-server-state` · `cn-fe-data-fetching` · `cn-fe-rendering-perf` · `cn-fe-error-ux` · `cn-fe-a11y` · `cn-fe-web-security` · `cn-fe-observability` · `cn-fe-feature-flags` · `cn-fe-scaling-evolution` · `cn-fe-architecture-diagram`

（积木已按文件 invoke，非路由表抄写。）

---

## 实现对照（非平行模块）

与切片实现顺序对齐：

1. 登录 + 壳 + Home 列表 + brief  
2. Studio + bootstrap + 预览 iframe（C1）  
3. 对话 + 单任务 + 停止 + 构建中条（C2）  
4. 发布条 + 人闸 FSM + Update/取消公开（C3）  

对外「第一期完成」= 4 完成。预览外开标签必须带「预览」字样，不得写已发布。
