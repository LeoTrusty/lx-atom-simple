# 后端设计 — v1-publish-live

**status:** `draft`  
**slice-id:** `v1-publish-live`  
**pack:** `cn-backend-design`  
**对齐：** `design/frontend.md`（App Edge catalog；**独立 BFF 进程 = skip**）  
**handoff 范围：** 账号/项目、站点产物、预览构建、生产晋升。不做 Inbox、不做密钥库。

> 架构是假设：数字与切片边界变了，只重画被点名的片，不整图背诵。

---

## Pass-1 决策锁 · `cn-backend-design`

| ID | Decision | 锁定理由 | Change it when… |
|----|----------|----------|-----------------|
| B1 | **模块化单体** 一个 App 进程暴露 REST；`GET /projects/:id/studio` 为**进程内 loader-join**，不是第二个 BFF 服务 | 1 小队；FE D4；QPS ≪ 单机 SQL | `studio` p95 持续 >800ms 且 join 成为热点，或第二客户端要不同 DTO |
| B2 | **Postgres 单主** 管会话、工作区、项目、任务、消息、live 指针；**对象存储** 管站点静态产物 | 关系+事务（角色、单主任务、指针交换）；产物是不可变 blob | 写 QPS 或库体积逼近单节点量级（~1k QPS / 低 TB） |
| B3 | 生成/迭代 **异步**：POST 只入队+占槽，返回 `taskId`；Worker 调实现者 Agent | 完成时间是分钟级，不能吃 800ms 受理 SLO | 生成能同步 <2s（不会） |
| B3b | Chat/进度 **SSE 流式**（`GET …/tasks/:taskId/events`）；Worker 扇出到 App 连接；**无**全站 WS | 对齐 FE D5 逐字；仍守受理 SLO | 多实例无共享总线且 SSE 断流率高 → 加 Redis pub/sub 一档 |
| B4 | 队列用 **同一 Postgres `SKIP LOCKED`**（表即队列），at-least-once + 幂等 | 本量级不值得上 Kafka | 积压持续、要独立扩 worker 且 DB CPU 被锁抢占 |
| B5 | Preview ≠ Live：**两套 origin + 两套 blob 前缀**；live 只换 **指针**（`live_revision_id`）；失败不改指针 | US-3/4 护栏 | 需要原子多区域切换 |
| B6 | 人闸 = **Owner 会话下的 publish mutation**；Agent **无** publish 凭证；超时未批 = 根本不发 POST | US-6；FE 对话框是 UX | Agent 必须代发 → 另做批准票据（本期不做） |
| B7 | 会话 **HttpOnly cookie**；预览 origin **短时预览 cookie / 签名 URL**；live **匿名** | FE D7/D8 | 客户不登录看预览挡住 H1 |
| B8 | ID：**UUIDv7/ULID** 应用侧生成 | 可排序、防枚举、无单点 ticket | 单库 SERIAL 已够且不在乎枚举 |
| B9 | 站点 **Pull CDN**；指纹路径长 TTL；live 首页短 TTL 或 `stale-while-revalidate` | H1 外人打开；取消公开有缓存延迟 | 单区域内测流量 CDN 账单无意义 → 先 origin |
| B10 | 额度账本不做；**并发硬顶**（平台级 in-flight 构建）→ `KILL`/`BUSY` 文案「暂时无法生成」 | PRD | v3 账本 |

---

## 1. Problem & scope · `cn-backend-requirements-scoping`

**一句话：** 给登录用户一个默认工作区，把 brief 变成可预览多页静态站，允许同一项目再构建，经 Owner 把某一预览 revision **晋升**为稳定平台子域；未登录能打开 live 首页。

### 功能（仅核心 4）

1. **账号/工作区/项目** — 魔法链登录；默认一工作区；列表不串区；Owner / editor / viewer。  
2. **生成与迭代构建** — 受理 brief/消息；单主任务；填空最多 3；产物 ≥2 页静态站进预览 origin。  
3. **Studio 读模型** — 一次 join 给出 project + task + preview + live；消息另拉。  
4. **生产晋升** — publish / update / unpublish；幂等 job；失败保持上一 live 指针。

### 非功能（有数或 n/a）

| 项 | 值 |
|----|-----|
| Scale | 见 §2；海滩 **1k DAU 初值待测**，12 个月仍 ≪ 单库 |
| Read:write | 构建中 **SSE 长连接**主导读（Chat/进度）；写是任务/发布，少 |
| 受理延迟 | `studio` / `generate` **受理** p95 ≤ 800ms（对齐 FE；**初值待测**） |
| 构建完成 | 分钟级；不进同步 SLO |
| 可用 | App API **99.5%** 内测（约 3.6h/月）；live 站点 **99.5%** 但发布失败须保持旧版 |
| 一致性 | 角色/任务槽/live 指针 **强（单行事务）**；CDN live **允许短暂陈旧** |
| 耐久 | 项目/指针 RPO≈0（同步盘）；构建中丢失可重跑；blob 多副本 |
| 安全 | PII=email；无密钥库；站点 HTML 不可信 |

### 具名 out-of-scope

- C4 Inbox / 表单落库（生成站表单须标明未保存或 mailto）  
- 密钥 Vault、连接器 OAuth、自定义域、Git、Stripe、搜索、多工作区产品、私密站密码门、多区域、服务网格、独立 BFF 进程、**全站 WebSocket 平台**（Chat 只用 per-task SSE）  

**覆盖扫描：** 全文检索 **延期**。分片计数器 **延期**。高流量日志管道 **延期**（单服务日志+相关 id）。媒体 = 站点 blob。ID = B8。SLO = 本节。

### 假设

| # | 假设 |
|---|------|
| H-a | 内测/海滩用户；不是消费级 DAU |
| H-b | 站点 = 静态多页（HTML/CSS/JS/图）；无服务端渲染用户站 |
| H-c | 一种登录=魔法链（与 FE D11） |
| H-d | 实现者 Agent 是 **Worker 出站调用**（本设计锁边界与任务机，不锁模型/编排框架 → `cn-agent-design`） |
| H-e | 平台一个区域 |

---

## 2. Scale estimates · `cn-backend-back-of-the-envelope`

**输入（写明，一位有效数字）：** DAU **1,000 初值待测**；峰值因子 **2×**；其中 **30%** 日活会点一次生成或迭代；平均构建墙钟 **5 min**；进行中 **单项目 1 条 SSE**（非 2s 轮询主路径）。

| 量 | 算法 | 结果 | 迫使 |
|----|------|------|------|
| 日构建次数 | 1e3 × 0.3 | **~300 /day** | 不是写爆炸 |
| 同时构建（粗） | 300 × 5min / 1440min | **~1** 平均；峰值估 **10–20** | 硬顶 20 **初值待测** |
| 并发 SSE | ≈ 同时构建数（≤20） | **~10–20** 长连接 | 单机可扛；注意代理 idle timeout |
| 兜底 task GET | 仅断线；≪ 旧 0.5Hz 设计 | **≪10 QPS** | 远低于 SQL ~1k QPS |
| Studio/列表读 | 1k × ~20 req/day / 86400 × 2 | **~0.5–5 QPS** | 不需要 Redis 为规模 |
| 写 QPS | 构建开始+消息+发布 ≪ 1 | **<5** | 单主 Postgres |
| 元数据存储/年 | 1k 用户 × 5 项目 × ~50KB + 消息 10k×2KB | **≪ 10 GB** | 不拆分片 |
| Blob | 300 构建/day × ~5 MB 站 | **~1.5 GB/day**；年 ~0.5 TB 若全留 | 对象存储+生命周期，不进 Postgres |
| 带宽 | live 外人打开：1k 发布站 × 少访客 | 边缘为主 | CDN 为 H1 打开体验，非为 API QPS |
| App 机 | 峰值 REST <50 QPS + ≤20 SSE | **1–2** 无状态实例 | LB 在第 2 实例时才刚需；SSE 要粘滞或共享 pub 缓冲 |

**结论：** 数字 **不** 迫使分片、Kafka、独立缓存集群、微服务。数字 **确实** 迫使：构建异步、blob 不进行存、live 与预览隔离、**Worker→App 的流式扇出**（进程内总线或同机通道即可）。

---

## 3. API（App 边 = 前端 catalog）· `cn-backend-api-design`

**协议：** REST/JSON 为主；Chat/构建进度另开 **SSE**（`text/event-stream`，载荷对齐 Vercel AI SDK Data Stream）。无 GraphQL。无全站 WebSocket 平台（FE D5）。  
**版本：** `/v1` 前缀；只做加法。  
**错误：**

```json
{ "error": { "code": "string", "message": "string", "retryable": false } }
```

| HTTP | code 例 |
|------|---------|
| 400 | `CLARIFY_REQUIRED`（仍缺三要素；可带 `clarifyPrompt`）`INVALID_KIND` |
| 401 | `UNAUTHENTICATED` |
| 403 | `FORBIDDEN` `KILL_GENERATE` `KILL_PUBLISH` `POLICY_DENIED` |
| 404 | `NOT_FOUND` |
| 409 | `TASK_BUSY` `NO_PREVIEW` `LIVE_ALREADY_CURRENT` |
| 410 | live 已取消公开（**托管边**，非 App） |
| 429 | `RATE_LIMITED`（带 `Retry-After`） |

**幂等：** `generate`/`iterate` 用 `clientRequestId`（同一项目 24h 内重放返回同一 `taskId`）。`publish*` 用 `idempotencyKey`（Owner+project+intent 范围，TTL 24h）。GET 自然幂等。

**分页：** 项目列表本期 offset 可（小静态集）。消息 **cursor**（`created_at,id`）。

### 与 `frontend.md` 1:1 的 ops

路径保持前端表；实现可挂 `/v1`。

| op | 行为要点（后端） |
|----|------------------|
| `POST /auth/magic-link` | 总是 `{ok:true}`；有用户则发信。token **只存 hash**，TTL 15min，单次。 |
| `POST /auth/magic-link/consume` | 校验；无用户则创建+默认工作区+Owner membership。`Set-Cookie` 会话。 |
| `POST /auth/logout` | 删会话。 |
| `GET /me` | `{ userId, email }` |
| `GET /workspaces/current/projects` | **仅** cookie 里 current workspace（默认唯一）。`{ items: [{ id, name, updatedAt, previewReady, liveStatus }] }` |
| `POST /workspaces/current/projects` | `{ brief }` → `{ projectId }`；不自动当构建成功。Home 再 `generateStart` **或** 实现允许同一请求链式：仍返回 projectId；任务另字段。推荐 **拆开** 以匹配 FE「create 然后 generate」。 |
| `PATCH /projects/:id` | `{ name }` editor+ |
| `GET /projects/:id/studio` | **loader-join（同进程、同请求并行读四块）**：`{ project, membership, currentTask, preview, live, capabilities }`。p95 目标 800ms。**不**含 messages 全文。 |
| `GET /projects/:id/messages` | cursor 页；reader |
| `POST /projects/:id/generate` | 校验三要素/违禁/kill/硬顶/单槽；入队；**仍只返回 `taskId`**（守受理 SLO）。 |
| `POST /projects/:id/iterate` | 须已有成功 preview；否则 409/400「先生成」。 |
| `POST /projects/:id/tasks/current/stop` | cooperative cancel；status `stopping`→终态；扇出 cancel 到进行中的 SSE。 |
| `GET /projects/:id/tasks/:taskId/events` | **SSE**：鉴权 reader；仅本项目该 `taskId`。事件含 text delta、计划短句、工具收据、`task.status`、终态。协议优先 AI SDK Data Stream；断线客户端可重连（at-least-once 增量，客户端去重）。**不做**全站 WS。 |
| `GET /projects/:id/tasks/current` | `{ task, clarifyPrompt? }`；无任务则 `idle`。**兜底**；非流式正文主路径。 |
| `GET /projects/:id/preview` | join 的子集；调试用。 |
| `POST /projects/:id/publish` | Owner；`intent`；须 `preview.status=ready`；unpublish 须曾 public。返回 `{ jobId }`。 |
| `GET /projects/:id/publish-jobs/:jobId` | Owner；`queued\|running\|succeeded\|failed` + 终态 `live` 快照。 |
| `GET /projects/:id/live` | join 子集。 |

**`live` 快照（权威）：**

```json
{
  "status": "never | public | unpublished",
  "revisionId": "ulid | null",
  "publicUrl": "https://{slug}.sites.<host>/ | null",
  "hasUnpublishedChanges": true
}
```

`hasUnpublishedChanges` = `preview.revisionId != live.revisionId` 且 live 曾 public（服务端算，禁止客户端猜）。

**`preview`：** `{ status: "none|ready|failed", revisionId, previewUrl }`。`previewUrl` 指向 **preview origin**，带 revision；**不得**与 `publicUrl` 同语义。

**`task.status`：** `idle | running | stopping | succeeded | failed | rejected`。`rejected` = 填空耗尽/违禁/kill（未跑 Worker）。

**CSRF：** 浏览器 cookie 会话 → 要求 `Origin`/`Host` 匹配 **或** double-submit CSRF cookie。mutation 无 CSRF 则 403。

**Agent：** 无本 catalog 的 publish 权限。Worker 用 **内部** 凭证写 blob + 更新 task/preview 行，不能 UPDATE `live_*`。

---

## 4. High-level design · `cn-backend-service-decomposition` + `cn-backend-architecture-diagram`

每个盒子必须对应 §1–§2 的需求或数字。

```mermaid
flowchart TB
  subgraph dns [DNS]
    AppN[app host]
    PrevN[preview host]
    LiveN["*.sites host"]
  end
  subgraph edge [Edge]
    AppLB[L7 App]
    CDN[Pull CDN live+assets]
  end
  Browser --> AppN
  Visitor --> LiveN
  Iframe --> PrevN
  AppN --> AppLB
  LiveN --> CDN
  PrevN --> OriginHost
  CDN --> OriginHost
  AppLB --> Monolith
  subgraph mono [Modular monolith]
    Auth[auth]
    WS[workspace]
    Join[studio join]
    BuildAPI[build API]
    PubAPI[publish API]
  end
  Monolith --> PG[(Postgres)]
  Monolith --> Q[jobs SKIP LOCKED]
  BuildAPI --> Q
  PubAPI --> Q
  Q --> BuildW[build worker + Agent]
  Q --> PubW[publish worker]
  BuildW --> Blob[(Object store)]
  PubW --> Blob
  BuildW --> PG
  PubW --> PG
  BuildW -->|token/plan/tool events| Bus[task event bus]
  Bus -->|SSE per taskId| Browser
  Browser -->|GET tasks/:id/events| Monolith
  OriginHost --> Blob
  Auth --> Mail[Email]
```

| 组件 | 类型 | 挣来的位置 |
|------|------|------------|
| DNS 三套名 | 入口 | Preview ≠ Live；App cookie 不泄漏到用户站 |
| L7 App | 单区域入口 | TLS、路由、以后第二实例；**一期一实例也可无独立 LB**（数字允许） |
| 模块化单体 | 服务 | 小队+事务（任务槽、指针）；join 无网络扇出 |
| Postgres | 状态 | QPS/存储远低于单节点 |
| jobs 表 | 异步 | 构建/发布分钟级，解耦受理 SLO |
| Build worker | 任务 | 实现者；单项目单槽在 DB 约束；边跑边扇出 SSE |
| Publish worker | 任务 | 复制/指派 blob + 改指针；失败不写指针 |
| task event bus | 流 | 一期内存；多实例再 Redis pub/sub |
| Object store | blob | 站点 MB 级；不进行存 |
| Preview origin | 动态/短缓存 | 鉴权后读 `preview/{project}/{rev}` |
| Live CDN | 内容分发 | 未登录打开；指纹资产长 TTL |
| Email | 出站 | 魔法链 |

**不做：** 服务发现、mesh、独立 BFF、Redis 集群（会话在 PG；规模不逼缓存）。

**模块边界（同进程，禁止跨模块乱 SQL）：** `auth` · `workspace` · `project` · `build` · `publish` · `hosting`（origin 读 blob+指针）。`studio join` 只 **读** 各模块查询函数，不复制业务规则。

---

## 5. Data model · `cn-backend-data-storage` + `cn-backend-sequencer` + `cn-backend-blob-store`

**SQL 默认。** 访问：按 `user_id`/`workspace_id`/`project_id` 点查；列表 `workspace_id + updated_at`。

### 主键

全部 `id ULID/UUIDv7`。slug 另用 **短稳定** `live_slug`（创建时生成，**永不因改名而变** — 稳定公网 URL）。

### 表（逻辑）

| 表 | 关键列 | 索引 / 约束 |
|----|--------|-------------|
| `users` | id, email unique, created_at | email |
| `magic_link_tokens` | token_hash, user_email, exp, used_at | hash unique |
| `sessions` | id, user_id, exp, csrf_secret | user_id |
| `workspaces` | id, name | |
| `memberships` | workspace_id, user_id, role | PK (ws, user)；role ∈ owner,editor,viewer |
| `projects` | id, workspace_id, name, kind=`web`, brief_text, clarify_count, live_slug, preview_revision_id, live_revision_id, live_status | (workspace_id, updated_at)；live_slug unique |
| `tasks` | id, project_id, kind generate\|iterate, status, client_request_id, started/ended, error_code, agent_run_id | **部分 unique：** 至多一行 `status in (running,stopping)` per project；unique (project_id, client_request_id) |
| `messages` | id, project_id, role user\|assistant\|system, body, created_at | (project_id, created_at, id) |
| `revisions` | id, project_id, task_id, blob_prefix, page_count, created_at | project_id |
| `publish_jobs` | id, project_id, intent, idempotency_key, status, from_revision, error | unique (project_id, idempotency_key) |
| `jobs` | id, type build\|publish, payload, run_at, locked_until, attempts | `FOR UPDATE SKIP LOCKED` 取 |
| `idempotency_keys` | key, user_id, response_hash, exp | PK key |
| `platform_limits` | inflight_builds, kill_generate, kill_publish | 单行配置 |

**Live 指针：** 只存在 `projects.live_revision_id` + `live_status`。晋升 = 事务内：job succeeded **且** blob 已可见 → update 指针。失败 = rollback 指针（根本不 update）。

### Blob 键

```
sites/{projectId}/rev/{revisionId}/index.html
sites/{projectId}/rev/{revisionId}/...
```

预览与生产 **同一 immutable 前缀**（一次构建一份）。区别只在 **哪个指针 + 哪套 host/鉴权**。禁止「预览目录再拷一份才叫 live」作为正确性条件（拷贝可选作隔离，但指针才是权威）。若实现选择 copy-on-publish：失败不得改指针；成功后再切。

**上传：** Worker 多 part PUT 小文件循环即可（站 ~5MB）。版本即新 `revisionId`。

**表单：** 构建清单注入：submit 拦截或 action=`mailto:`；**无** `submissions` 表。

---

## 6. 一致性、缓存、异步、托管 · 多积木

### 一致性 · `cn-backend-consistency-coordination`

| 不变量 | 模型 | 机制 |
|--------|------|------|
| 同时一个主构建 | 强 | 部分 unique + 409 `TASK_BUSY` |
| 非 Owner 不能改 live | 强 | 会话角色检查，不靠 UI |
| Preview ≠ Live 展示 | 强（元数据） | 两字段；CDN 可短期陈旧 |
| 发布失败旧站仍在 | 强 | 先 blob 后指针；失败不切 |
| 消息顺序 | 因果/插入序 | `(created_at,id)` |
| 列表跨请求 | read-your-writes | 读写都走主；无只读副本本期 |

无 2PC、无跨服务 saga。publish job 是 **本地状态机** + 补偿=不切指针。

### 缓存 · `cn-backend-caching`

API：**默认不引入 Redis**。`studio` 每次读主库（四次点查，量级允许）。  
若以后 studio 打满：cache-aside `studio:{id}` TTL 2s，**写任务/发布时删键**；live 指针禁止长时间脏缓存。

CDN 不是 App 缓存。App HTML `Cache-Control: no-store`。

### 异步 · `cn-backend-messaging-streaming` + `cn-backend-task-scheduling`

- **受理路径同步**（校验+占槽+插 job+201）。  
- **Worker pull + lease**（`locked_until` 可见性超时，心跳续约；构建 10min、发布 2min **初值待测**）。  
- 投递 **at-least-once**；Worker 幂等：同一 `task_id` 重复执行只写同一 `revisionId` 或 no-op。  
- **SSE 扇出：** Worker 在跑实现者时把 text delta / 计划短句 / 工具收据 / task 相位推到 **进程内（或同机）task 总线**；App 的 `GET …/events` 订阅该 `taskId`。一期单实例可内存 Map；第二 App/Worker 实例出现再升一档 Redis pub/sub（**不是**提前上 Kafka）。  
- 流与落库：**`messages` 表仍是刷新后权威**；SSE 可 at-least-once，客户端按 chunk id / 序号去重。  
- 失败：attempts 上限 → task/job `failed`；**DLQ= jobs 行 status=dead** 人工看；SSE 发终态事件后关连接。  
- 无全局 cron 平台；魔法链过期用查询懒删。

**停止：** API 置 `stopping`；扇出 cancel；Worker 循环看旗；超时仍跑则租约到期另一 worker 见 stopping 直接收束 failed/cancelled。

### 边缘 · `cn-backend-dns` + `cn-backend-load-balancing` + `cn-backend-content-delivery`

| 名 | 记录 | 后端 |
|----|------|------|
| `app.` / `api.` | ALIAS → App（可同进程） | 会话 API |
| `preview.` | ALIAS → hosting | 校验预览 cookie/签名 |
| `*.sites.` | ALIAS → CDN → origin | Host → slug → live 指针 → blob |

一期单区域：**simple DNS**，不做 Geo/failover。TTL 60–300s。  
第二 App 实例出现再上 L7 + `/healthz` 存活、`/readyz` 探 PG。会话在 PG → **无粘滞**。

**CDN：** 资产 `/rev/{id}/_assets/*` 指纹 **长 TTL immutable**。HTML **短 TTL**（30–60s）或 SWR。取消公开：origin 返 410；CDN 最长 TTL 内仍可能旧页（产品文案 **初值待测**）。purge 尽力，不保证全球立刻。

**预览：** `private, no-store` 或仅登录用户 cookie；**禁止** CDN 当公开预览。

---

## 7. 构建与晋升状态机（深潜）

### Build

```
validate → enqueue(running) → worker → (clarify? 不占成功预览)
        → write blob + revisions row → preview_revision_id = new
        → succeeded
失败 → preview 指针不变（无空白成功态）
```

填空：`clarify_count < 3` 时 `rejected`+`CLARIFY_REQUIRED`，**不**起 worker。第三次仍缺：不再生成。  
违禁/kill：`rejected`，无任务空转。  
「成功但 0 页/1 页」：worker 标 `failed`，原因可行动；**不**把残页标 `preview.ready`。

迭代：新 revision；**不**碰 `live_revision_id`。

### Publish

```
Owner POST → job queued
worker: 确认 revision blob 完整
  publish/update: 事务 SET live_status=public, live_revision_id=preview_revision_id
  unpublish: SET live_status=unpublished, 指针可保留作审计但 origin 对访客 410
失败: 不修改 live_* ；job.failed
```

无预览 ready → 409 `NO_PREVIEW`。非 Owner → 403。  
FE reconciling：只 GET job；**禁止**超时再 POST 除非新 idempotencyKey（产品上应沿用同一 key 直到终态）。

---

## 8. Key decisions & trade-offs · `cn-backend-design`

| Decision | Solves | Worsens | Change it when |
|----------|--------|---------|----------------|
| B1 模块化单体 + 进程内 studio join | 一 RTT；无 BFF 运维；事务简单 | 四域偶合在一进程；join DTO 变肥 | studio p95>800ms 持续或第二客户端要瘦身 → 抽只读 BFF **或** 拆 messages（已拆） |
| B2 PG + 对象存储 | ACID 槽/指针；blob 不撑爆行存 | 两套备份；跨系统「成功」靠指针纪律 | 元数据写逼近 1k QPS → 先只读副本再分片 |
| B3/B4 PG 队列异步构建 | 受理 SLO；海滩运维够 | at-least-once 重复；DB 兼 broker | 积压/锁等待可见 → Redis/SQS |
| B3b per-task SSE | 逐字 Chat；无全站 WS | 长连接与代理 idle；多实例要总线 | 断流率高 / 多副本 → Redis pub/sub |
| B5 指针晋升而非原地改 blob | 失败旧站仍在；Preview≠Live | 多 revision 占存储 | 存储费痛 → 生命周期删未被指针引用的 rev |
| B6 人闸=Owner HTTP | 无批准则公网不变 | Agent 不能「帮你上线」 | 产品要 Chat 内批准 → 批准票据 |
| B7 cookie 分 origin | XSS 面；live 匿名 H1 | 预览分享弱 | 短链预览令牌 |
| B9 CDN 仅 live | 外人打开延迟 | 取消公开延迟 | 内测可先 origin |
| 无 Redis | 少 SPOF | studio 每次打库 | 读 QPS 上百且 PG CPU 高 |
| 硬顶代替账本 | 护栏「暂时无法生成」 | 不公平排队 | v3 |
| ULID | 无中心 sequencer | 比 SERIAL 宽 | 从不需要分布式写 |

---

## 9. Failure modes & degradation · `cn-backend-resilience-failure`

| 依赖 | SPOF? | 降级（用户看到） | 恢复（禁踩踏） |
|------|-------|------------------|----------------|
| Postgres | 是（一期） | App 5xx；**live 静态仍可由 CDN/blob 提供上一版** | 备份恢复；不自动重放 publish |
| Object store | 写路径是 | 构建/发布 fail；已缓存 live 仍可 | Worker 有界重试；不切指针 |
| Build worker / Agent | 否（可重启） | 任务 running 超时→failed；预览旧版+未生效条；SSE 发 failed 后关 | 租约过期；attempts 上限；**不**无限重试 LLM |
| SSE / 事件总线 | 否（可降级） | Chat 停字；UI 标「状态可能旧」；兜底 `taskGet` | 重连同 taskId；历史以 `messages` 为准 |
| Publish worker | 否 | job failed；live 旧 | 同 key GET 终态 |
| Email | 魔法链 | 总是 ok 文案；用户收不到信 | 重发；不泄露是否注册 |
| CDN | live 读 | 回源或 5xx 不可用页 | origin 仍按指针服务 |
| 入站突发 | 否 | 429 | 每用户 generate 限流；平台 inflight 硬顶 |
| 预览 origin | 预览 | Studio 岛错；发布条仍用元数据 | iframe 不拖垮 API |

**超时：** Agent 调用硬超时；DB 语句超时；HTTP 出站一律 timeout。  
**重试：** 出站仅幂等 GET/blob PUT；**禁止** API 层自动重试 POST generate/publish。  
**熔断：** Agent 连续失败 → `kill.generate` 或 worker 暂停取新 job（fail closed 新生成）。  
**舱壁：** 构建线程池 ≠ 请求线程池。  
**限流：** 每用户每分钟 generate/iterate；全站 inflight。Limiter 挂了：**生成 fail closed**（贵/不可控），读 API fail open。

**发布丢响应：** job 行已在；客户端 poll；Worker 只认 job id。

---

## 10. Observability · `cn-backend-observability`（日志管道延期）

**SLI/SLO（内测）：**

| SLI | SLO |
|-----|-----|
| `GET /projects/:id/studio` 成功且 <800ms | 95% **初值待测** |
| `POST generate` 受理 <800ms 且 2xx/4xx（非 5xx） | 99% |
| 发布 job 终态（成功或明确失败）< 2min | 99% |
| live 首页非 5xx（CDN） | 99.5% |

**RED：** 各 catalog 路径。**USE：** PG 连接、jobs 积压、inflight builds、blob 错误。  
**相关 id：** `request_id` 写入日志；task/job id 贯穿 Worker。  
**告警（有主人才 page）：** 积压 >N、生成 5xx 尖峰、live origin 5xx、指针切成功但 origin 404（晋升 bug）。无值班则文档写未排班，只记盘。  
**禁止日志：** magic token、cookie、brief 全文、站点源码可截断。

健康：liveness 进程；readiness PG ping。

---

## 11. Scale evolution · `cn-backend-scaling-evolution`

| 现在 | 下一瓶颈 | 信号 | 下一步（只走一档） |
|------|----------|------|-------------------|
| 单机/单区单体+PG+blob | Worker 被慢 Agent 占满 | inflight 顶满、排队时长 | 加 worker 副本（仍 SKIP LOCKED） |
| | SSE 代理 idle 掐断 | 断流告警 / 重连风暴 | 心跳 event + 调超时；仍不稳 → Redis 总线 |
| | 多 App 实例无共享总线 | 连到「无 Worker」的实例收不到流 | Redis pub/sub 一档（仍非 Kafka） |
| | studio p95 | join 变肥 | 独立只读聚合 **或** 减字段 |
| | live 带宽 | CDN miss/源流量 | 已有 CDN；origin shield |
| | 写指针热点 | 不会先到 | — |
| 10× DAU（1万） | 仍可能单主 PG | 测量后再只读副本 | 勿预分片 |
| 100× | 构建队列与 blob 生命周期 | 存储 $ | 独立队列 + 删未引用 rev |

**不预做：** 多区域、分片、Kafka、mesh。

---

## 12. Pivot triggers · `cn-backend-design`

| Signal | 作废假设 | 只重画 |
|--------|----------|--------|
| studio p95 持续 >800ms | B1 join 够用 | 聚合层/字段；不改指针模型 |
| 邮件链激活失败主导流失 | H-c 魔法链 | 仅 auth |
| 客户必须不登录看预览 | B7 预览要会话 | hosting 预览令牌；live 公开不变 |
| 队列积压+PG 锁等待 | B4 PG broker | jobs 迁 SQS/Redis；表结构其余不动 |
| v2 提交落库 | 无 submissions | hosting 表单 POST + Inbox；禁止改 live 指针语义 |
| v3 点选/同 origin | 预览隔离 | CSP/host；构建产物契约可变 |
| 丢项目工单（多工作区） | 单 WS | membership 切换；构建/晋升不动 |

---

## 13. Open questions

| 问题 | 临时 | Blocking? |
|------|------|-----------|
| 魔法链 vs 密码 | 链 | 否 |
| CDN 内测是否上 | 流量小可 origin；H1 外人打开建议最小 CDN | 否 |
| 预览 cookie vs 签名 URL | 签名 URL 更简单（TTL 短、iframe src） | 否 |
| Agent 运行时 | `cn-agent-design` | 边界已锁 |
| 违禁词表 | 最小正则+人工；假阳性宁可拒 | 否 |

---

## 14. Decision delta

N/A — 首次草稿，非 settled 修订。

---

## Weakest point · `cn-backend-design`

**最先裂的是「异步构建 + 外部 Agent」：** 队列、租约、停止、成功却无合格页，都会让用户觉得「说了但预览没变」，而元数据/指针模型相对稳。其次才是单区 Postgres SPOF（对 **live 已发布站** 影响小于 App，因为静态走 blob/CDN）。

---

## Skills composed

`cn-backend-requirements-scoping` · `cn-backend-back-of-the-envelope` · `cn-backend-api-design` · `cn-backend-service-decomposition` · `cn-backend-data-storage` · `cn-backend-sequencer` · `cn-backend-blob-store` · `cn-backend-caching` · `cn-backend-messaging-streaming` · `cn-backend-task-scheduling` · `cn-backend-consistency-coordination` · `cn-backend-resilience-failure` · `cn-backend-dns` · `cn-backend-load-balancing` · `cn-backend-content-delivery` · `cn-backend-observability` · `cn-backend-scaling-evolution` · `cn-backend-architecture-diagram`

**延期未开菜谱：** `cn-backend-distributed-search` · `cn-backend-sharded-counters` · `cn-backend-distributed-logging`（高流量管道）。

---

### Validation

- [x] §8 每行有 Worsens 与触发  
- [x] §2 有单位与假设  
- [x] §1 具名 OOS  
- [x] §9 关键依赖有降级（非只 retry / 非 Weakest 顶替）  
- [x] §12 ≥3 Pivot  
- [x] §4 组件对应 §1–2  
- [x] 覆盖扫描：媒体/ID/搜索/日志/SLO 已做或延期  
- [x] Decision delta N/A  

**与前端 BFF：** 无独立 BFF 服务。App 单体提供 FE catalog 全部 path；`studioBootstrap` 为服务端 join，满足「BFF=skip 仍要列出 ops + 关 RTT」。
