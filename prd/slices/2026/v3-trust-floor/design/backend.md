# 后端设计 — v3-trust-floor

**status:** `draft`  
**slice-id:** `v3-trust-floor`  
**pack:** `cn-backend-design`  
**对齐：** 本切片 `design/frontend.md`（Edge catalog 增量）；前置 `prd/slices/2026/v1-publish-live/design/backend.md`  
**handoff：** 密钥存放、额度账、禁止值进日志；点选保存收据；粘贴服务端再拒。不做 Inbox 新规则、不做 OAuth 市场。

> 架构是假设：数字与切片边界变了，只重画被点名的片。本切片 **不测新主价值假设**——护栏优先。

---

## Decision delta（相对 v1）· `cn-backend-design`

| Prior (v1) | New (v3) | Trigger | keep \| change \| drop |
|------------|----------|---------|------------------------|
| B10 硬顶代替账本 | **工作区额度账本** + 耗尽 Deny 新构建；**live 指针/托管不停** | C-credits / US-credits；B10 Change-when | **change** |
| 无密钥库 | **Workspace secrets** 加密存值；API 只回 meta；Worker 按名解析 | C-keys / US-7 | **add** |
| 消息体可信用户字 | generate/iterate **服务端粘贴启发式拒** + 可选 `paste-check` | S7.1 | **add** |
| 写预览仅 Agent 全量构建 | **visual-patch** 短路径：结构化补丁 → 新 revision；失败不改 `preview_revision_id` | C-visual / FE V4 | **add** |
| B1 模块化单体 | 同进程加模块 `secrets` · `credits` · `visual`；仍无独立 BFF | FE V11 | **keep** + 模块 |
| B2 PG + blob | 密钥密文与额度行进 PG；站点产物仍 blob | 量级仍 ≪ 单库 | **keep** |
| B3/B4 异步构建 | 继承**当前实现队列**（BullMQ/Redis 或 PG SKIP LOCKED）；本切片只加 job 类型与入队前 credits gate | STATUS 已接线 Redis | **keep** 队列选型 · **add** gate/job |
| B5 Preview≠Live 指针 | visual / iterate 只动 preview；live 不动 | US-9 | **keep** |
| B6 人闸 publish | 不变；默认无发信 → 无「生产密钥确认」硬依赖 | handoff | **keep** |
| Agent 无 publish 凭证 | Agent **仍无** publish；**另无**「读出密钥明文进 Chat」工具 | H4 | **keep** + 强化 |

---

## Pass-1 决策锁 · `cn-backend-design`

| ID | Decision | 锁定理由 | Change it when… |
|----|----------|----------|-----------------|
| S1 | 密钥：**信封加密**（DEK 加密 value，KEK 来自环境/KMS）；库内只存 ciphertext + meta | H4；值不可进备份明文拷 | 合规强制托管 KMS + 轮换审计且现方案不够 |
| S2 | 解密只发生在 **Worker / 受控出站** 瞬时内存；API 响应、`messages`、日志、tracing、异常串 **永不**含明文 | US-7；handoff | — |
| S3 | 额度：**工作区余额行 + 流水**；`canStartBuild` 服务端算；读失败 → **fail closed**（拒新构建） | Sc.1/2；FE V7 | 产品接受 unknown 仍试建 |
| S4 | 耗尽：**不**改 `live_status`、**不**对 hosting 返 410；只拒 generate/iterate/visual | Sc.3；欠费误下线=0 | 滥用白嫖托管成本不可承受（产品另开闸） |
| S5 | 扣费时机：**任务受理成功占槽时预扣或冻结**；失败/取消按规则退回（见 §7）；禁止任务中途静默扣到负而不 Deny | 防「空转耗尽」与双扣 | 精确 token 账强制事后对账 |
| S6 | visual：**确定性补丁优先**（HTML/CSS 属性白名单）；做不到再降级短 Agent 任务；对外不承诺即时 | FE V4；DIFF | 产品书面批准无 Agent 即时且补丁覆盖率够 |
| S7 | visual 与 generate/iterate **共享单主任务槽**；`TASK_BUSY` 同样适用 | v1 单任务；S9.2 | 产品允许多并行微调 |
| S8 | `secretRefs`：消息只存 **name/id 引用**；Worker 解析失败 → task failed，**不**把值写入 messages | S7.2 | Agent 协议改引用语法 |
| S9 | 粘贴检测：服务端规则（`sk_`、PEM、高熵长串等）；命中 → 400 `SECRET_PASTE_DENIED`；不落库原文 | S7.1 | 误伤率高 → 收紧规则而非关闭 |
| S10 | 模块边界：`secrets` · `credits` · `visual` 禁止跨模块直接读密文字段；build worker 经 **secrets.resolve(refs)** 门面 | 降泄露面 | — |

---

## 1. Problem & scope · `cn-backend-requirements-scoping`

**一句话：** 在 v1 账号/构建/发布之上，为工作区提供可引用的加密密钥库、可见且可强制的构建额度，以及把点选微调落成新预览 revision——且密钥不进对话、欠费不撕已上线站。

### 功能（仅核心 3）

1. **Secrets vault** — Owner CRUD；成员列表只见 meta；Chat/`#名` 引用；粘贴明文拒。  
2. **Credits** — 查询剩余与 `canStartBuild`；耗尽/未知拒新构建；已发布公网继续按上一 live 指针服务。  
3. **Visual patch** — Editor 提交白名单补丁 → 新 preview revision（或短任务降级）；不碰 live。

### 非功能（有数或 n/a）

| 项 | 值 |
|----|-----|
| Scale | 继承 v1 海滩 **1k DAU 初值待测**；密钥条数/工作区 ≪ 100；点选保存 ≪ 构建次数 |
| Read:write | credits/secrets **读多写少**；visual 写与构建同量级或更少 |
| 延迟 | `creditsGet`/`secretsList` p95 ≤ 500–800ms **初值待测**；visual **受理** ≤ 800ms；完成可秒～分钟 |
| 可用 | App API 同 v1 **99.5%** 内测；**credits 依赖故障时新构建 fail closed**；live 读路径不依赖 credits |
| 一致性 | 余额扣减/退回、任务槽、preview 指针、密钥写 **强（单库事务）**；CDN live 仍可短暂陈旧 |
| 耐久 | 密钥密文 RPO≈0；丢失 DEK/KEK = 密钥不可恢复（轮换前须重录）— 产品提示 |
| 安全 | PII=email；**密钥=机密**；站点 HTML 仍不可信；禁止值进日志 |

### 具名 out-of-scope

- OAuth 连接器目录、Stripe、Git、自定义域、Race、SEO/Ads  
- Inbox / J4 新规则（v2）  
- 像素设计工具、完整计费套餐引擎、SSO  
- 独立 BFF、多区域、把 Public 标记当浏览器安全保证  
- 对外 SLA「点选即时」

**覆盖扫描：** 搜索 **延期**。分片计数器 **延期**（额度用单行+流水即可）。高流量日志管道 **延期**（但密钥红线过滤必做）。媒体仍 = 站点 blob。ID = ULID。SLO = 上表。

### 假设

| # | 假设 |
|---|------|
| H-a | 默认不做发信/收款；Vault 仍建；Test env 够用，Production 列可先空 |
| H-b | KEK 来自部署密钥（env / 文件）；内测可无云 KMS |
| H-c | 队列形态继承运行时（BullMQ+Redis 或 PG job）；本设计不强制回退 |
| H-d | Agent 设计另见 `cn-agent-design`；本设计锁「引用解析门面」与「无明文落库」 |
| H-e | 单区域；live hosting 与 App API 故障域可分离（已发布站不因 API 额度查询挂） |

---

## 2. Scale estimates · `cn-backend-back-of-the-envelope`

**输入：** 同 v1 DAU 1k；另估：每工作区密钥 **≤20**；日点选保存 **≤100**；credits GET ≈ 每活跃会话 1/min 量级。

| 量 | 算法 | 结果 | 迫使 |
|----|------|------|------|
| secrets 读 QPS | 1k × 打开设置稀少 + 引用校验 | **≪ 10** | 单表 PG |
| credits 读 QPS | 1k × ~20/day 打开壳 + focus | **~1–5** 平均；峰 **~50 初值待测** | 仍可不引入专用缓存；可短 TTL 进程内 |
| visual 写 /day | ≤100 | **≪ 构建** | 同 worker 池即可 |
| 密文字节 | 1k ws × 20 × ~1KB | **≪ 100 MB** | 不进对象存储 |
| 流水行/年 | 300 构建/day × 2 事件 × 365 | **~0.2M 行** | 单表+归档即可 |

**结论：** 不迫使分片、独立额度服务、Kafka。迫使：**加密与日志红线**、**入队前 credits 闸**、**visual 与 build 同槽**、**hosting 路径零 credits 依赖**。

---

## 3. API（App 边 = FE catalog）· `cn-backend-api-design`

**协议：** 继承 v1 REST/JSON + 构建 SSE。本切片 **无** 新全站 WS。  
**错误：** 同 v1 envelope。增量 code：

| HTTP | code |
|------|------|
| 400 | `SECRET_PASTE_DENIED` `INVALID_SECRET_REF` `VISUAL_PATCH_INVALID` `REVISION_MISMATCH` |
| 403 | `FORBIDDEN` `CREDITS_EXHAUSTED` `CREDITS_UNAVAILABLE` `KILL_VISUAL` |
| 409 | `TASK_BUSY` `SECRET_IN_USE` `NO_PREVIEW` `PREVIEW_NOT_READY` |

**幂等：** `secretCreate` 可用 `(workspaceId, name, env)` 冲突 409。`visualPatchStart` 用 `idempotencyKey`（editor+project，TTL 24h）。credits 扣减与 job 同事务或 outbox，防双扣。

### 增量 ops（与 frontend.md 1:1）

| op | Method + path | 行为摘要 |
|----|---------------|----------|
| `creditsGet` | `GET /workspaces/current/credits` | 读余额行；失败 → `status=unknown` 且 `canStartBuild=false`（或 503+同语义） |
| `secretsList` | `GET /workspaces/current/secrets` | 仅 meta；按 name |
| `secretCreate` | `POST /workspaces/current/secrets` | Owner；加密存；响应无 value |
| `secretRotate` | `PUT /workspaces/current/secrets/:id` | Owner；轮换 ciphertext |
| `secretDelete` | `DELETE …/:id` | Owner；若 `secret_refs` 仍被未完成 task/连接占用 → 409 `SECRET_IN_USE`（本期无连接器则主要防并发引用缓存） |
| `generateStart` / `iterateStart` | 同 v1 | **先** paste 检 + credits gate + 角色；body 可带 `secretRefs[]`；消息落库剥明文 |
| `pasteCheck` | `POST /security/paste-check` | 可选；返回 risk；**不**存原文 |
| `visualPatchStart` | `POST /projects/:id/visual-patches` | editor；ready 预览；credits；占槽；入队；返回 jobId 或同步小补丁 revisionId |
| `visualJobGet` | `GET /projects/:id/visual-patches/:jobId` | 终态带 preview 快照 |

**Wire 例 — SecretMeta：**

```json
{ "id": "…", "name": "resend_test", "description": "…", "env": "test", "updatedAt": "…" }
```

**Wire 例 — credits：**

```json
{
  "remainingLabel": "还可开始约 12 次构建",
  "status": "ok|low|exhausted|unknown",
  "canStartBuild": true,
  "whoCanTopUp": "工作区 Owner"
}
```

**Wire 例 — visual patch request：**

```json
{
  "revisionId": "…",
  "patches": [
    { "selector": "[data-atoms-id=hero-title]", "prop": "text", "value": "更短标题" },
    { "selector": "…", "prop": "color", "value": "#1a1a1a" },
    { "selector": "…", "prop": "fontSize", "value": "18px" }
  ],
  "clientRequestId": "…",
  "idempotencyKey": "…"
}
```

`prop` ∈ `text|color|fontSize` 白名单；其它 → 400。布局类要求走 `iterateStart` + `visualContext`（非本 patch）。

---

## 4. High-level design · `cn-backend-service-decomposition` + `cn-backend-architecture-diagram`

```mermaid
flowchart LR
  App[App API 单体]
  Q[队列 BullMQ或PG]
  W[Worker]
  PG[(Postgres)]
  Blob[(Object store)]
  Host[Preview/Live hosting]
  App -->|credits/secrets/visual/build| PG
  App -->|enqueue| Q
  Q --> W
  W -->|resolve secrets 瞬时| PG
  W -->|put revision| Blob
  W -->|preview pointer only| PG
  Host -->|live 读指针+blob| Blob
  Host -.->|无 credits 查询| X[ ]
```

| 组件 | 满足的需求/数字 |
|------|----------------|
| App `secrets` 模块 | C-keys CRUD；响应无 value |
| App `credits` 模块 | C-credits 读与 gate |
| App `visual` + build 入队前闸 | C-visual 受理；共享任务槽 |
| Worker visual/build | 写 blob + 只更新 preview 指针 |
| Postgres | meta、密文、余额、流水、任务 |
| Object store | 站点 revision |
| Hosting | 访客打开 **不**读 credits/secrets |
| 队列 | 分钟级/秒级工作与 API 受理分离 |

**模块（同进程）：** 继承 `auth` `workspace` `project` `build` `publish` `hosting` `studio`；**新增** `secrets` `credits` `visual`。`studio join` **不**嵌入 secret 值；可附 `supportsVisualBridge` 位（来自 revision meta）。

---

## 5. Data model · `cn-backend-data-storage` + `cn-backend-sequencer` + `cn-backend-blob-store`

### 新增表

| 表 | 关键列 | 索引 / 约束 |
|----|--------|-------------|
| `secrets` | id, workspace_id, name, description, env `test\|production`, ciphertext, wrapped_dek 或 key_version, created_by, updated_at | **unique (workspace_id, name, env)**；**无** value 明文列 |
| `credit_accounts` | workspace_id PK, balance_units, status, updated_at | 一行一工作区 |
| `credit_ledger` | id, workspace_id, delta, reason `reserve\|settle\|refund\|grant\|adjust`, ref_type, ref_id, created_at | (workspace_id, created_at)；`ref` 幂等 unique |
| `visual_jobs` | id, project_id, base_revision_id, status, idempotency_key, result_revision_id, error, patches_json | unique (project_id, idempotency_key) |
| `revisions` 增量 | `supports_visual_bridge bool`；可选 `patch_source` | |

**不变量：**

- `messages.body` 经消毒后存储；检测到的疑似密钥 **拒写入**（非打码存盘冒充成功）。  
- `secretRefs` 存独立列或 JSON **ids/names only**。  
- preview 更新：`UPDATE projects SET preview_revision_id=$new WHERE id=… AND preview_revision_id=$expected`（防覆盖并发）。

### Blob

同 v1：`sites/{projectId}/rev/{revisionId}/…`。visual 成功 = **新 revisionId**（拷贝 base + 应用补丁），不可变。禁止原地改正在被 live 指向的对象（即使指针未切，也避免缓存诡异——新 key 更简单）。

---

## 6. 深潜：密钥 / 额度 / 点选 · 多积木

### 密钥 · `cn-backend-consistency-coordination` + 安全

1. Create：校验 Owner → 生成 DEK → AES-GCM 加密 value → 用 KEK wrap DEK → 事务插入 → 响应 meta。  
2. List/Get meta：任何 member；**SELECT 不含 ciphertext 到 API 层 DTO**（查询列白名单）。  
3. Resolve（仅 Worker 门面）：`resolve(workspaceId, names[], purpose)` → 明文 Map 存活于调用栈；出站后显式清零；审计日志只记 name/purpose/taskId。  
4. Rotate/Delete：Owner；Delete 前查进行中 task 是否引用（软阻）。  

**日志红线：** 全局 redactor：匹配 `sk_`、Bearer、PEM、ciphertext 字段名；测试断言「fixtures 不含明文」。

### 额度 · `cn-backend-consistency-coordination` + `cn-backend-resilience-failure`

```
reserve(units, ref=taskId)  — 事务：balance>=units 则扣减并 ledger；否则 CREDITS_EXHAUSTED
settle / refund             — 终态：失败全额退；成功则 reserve 已是结算（或差额调整）
```

- `creditsGet`：读 account；DB 错 → unknown + canStartBuild=false。  
- **Hosting / CDN / live GET：禁止调用 credits。**  
- 平台 `kill.generate` 与 credits 独立；任一拒绝即可。

### Visual · `cn-backend-task-scheduling` + `cn-backend-blob-store`

```
validate patches + revision match + role + credits + !task.running
  → 占槽（visual 也算主任务或挂 visual_jobs 且阻塞 build）
  → worker: 拉 base blob → 白名单 DOM/CSS 补丁 → 校验仍 ≥ 可导航页
  → 写新 blob + revisions 行 → CAS 更新 preview_revision_id
  → settle credits；释放槽
失败 → 不改 preview 指针；refund；job.failed
```

降级路径：补丁器无法定位 selector → 409/失败文案「请用对话改」或自动转 `iterate`（产品选一；**默认失败诚实，不静默转**以免双扣）。

「加入对话」：仅 `iterateStart` + `visualContext`（selector/摘要）；**无**第二套指针语义。

### 粘贴 · API 层

在 `generate`/`iterate` 解析 body 后、写 messages 前运行检测。命中：400，**零** message 行、**零** reserve。

---

## 7. Key decisions & trade-offs · `cn-backend-design`

| Decision | Solves | Worsens | Change it when |
|----------|--------|---------|----------------|
| S1 应用层信封加密 | 备份泄露不直接丢明文；实现快 | KEK 轮换与密钥丢失运维 | 合规要云 KMS/HSM 与自动轮换证据 |
| S2 仅 Worker 解密 | Chat/API 无值 | Agent 出站成敏感汇聚点 | 出现多消费者要 decrypt → 独立 secrets sidecar |
| S3/S4 账本 + 不停 live | H5 可见；外人链接不死 | 欠费仍耗 CDN/存储 | 滥用成本 > 信任收益 |
| S5 受理时 reserve | 防透支与空转 | 失败要退款路径 | 改为事后计量且能接受短时透支 |
| S6 确定性补丁优先 | 小改可控、易收据 | selector 易碎 | 补丁失败率高 → 统一短 Agent 并改文案 |
| S7 与构建同槽 | 无半态双写预览 | 点选与对话互斥 | 产品要并行微调 |
| S9 服务端再拒粘贴 | H4 不靠前端 | 误伤长串 | 误伤率 ↑ 收紧启发式 |
| 模块化单体扩展 | 与 v1 一致；事务简单 | 机密域与业务同进程 | 第二团队/合规要进程隔离 |
| Hosting 零 credits 依赖 | Sc.3 技术可执行 | 欠费停站做不到「一键」 | 产品改停站政策 |
| 不把 secrets join 进 studio | 缩泄露面 | 多一 RTT 开 Vault | FE 预算打满再考虑 meta-only join |

---

## 8. Failure modes & degradation · `cn-backend-resilience-failure`

| 依赖 | SPOF? | 降级（用户看到） | 恢复（禁踩踏） |
|------|-------|------------------|----------------|
| Postgres | 是 | API 5xx；**live 仍可由 CDN/blob** | 备份；不自动重放扣费 |
| Credits 读/写失败 | 逻辑是 | 新构建/visual Deny（`CREDITS_UNAVAILABLE`） | 修好后人工/自动对账；禁 fail open |
| KEK/KMS | 解密路径是 | 引用密钥的任务 failed；Vault 仍可列出 meta | 轮换 KEK；用户重录值 |
| Object store | 写路径 | visual/build fail；preview 旧指针 | 有界重试；不切 preview/live |
| Worker / Agent | 否 | job/task failed；SSE/轮询终态 | attempts 上限；refund reserve |
| 队列 (Redis 等) | 若用 BullMQ 则是写路径 | 无法入队 → 受理 5xx/503；已有 live 不动 | 队列恢复；禁重复 reserve 靠幂等 key |
| 粘贴误伤 | 否 | 用户改写或拆消息 | 调规则；审计 false positive |
| 补丁 selector 失效 | 否 | visual failed；预览不变 | 用户改用 Chat |
| 日志管道 | 否 | — | redactor 失败 → **丢弃该字段或整段**，宁可少日志 |
| 入站突发 | 否 | 429 | 每用户 visual/generate 限流 |

**重试：** 禁止 API 自动重试 POST secrets/visual/generate。Worker 仅幂等 blob PUT + 同 jobId。  
**熔断：** Agent/补丁连续失败 → `kill.visual` / `kill.generate`。  
**舱壁：** 解密与请求线程池隔离（同进程也要限并发 resolve）。

---

## 9. Scale evolution · `cn-backend-scaling-evolution`

| 信号 | 下一步 |
|------|--------|
| credits GET 成热点 | 进程内 TTL 2–5s cache；写 ledger 时 bump 版本戳 |
| 流水表变大 | 按月分区 / 冷存；账户行仍热 |
| 密钥合规升级 | 外置 KMS + 审计流；API 进程不再持长期 KEK |
| visual 成为主写路径 | 补丁 worker 池与 LLM worker 分队列 |
| 10× DAU | 仍先垂直扩 PG；账本勿过早微服务 |

**当前瓶颈预期：** 不是 QPS，而是 **密钥操作正确性** 与 **补丁/Agent 正确性**。

---

## 10. Pivot triggers · `cn-backend-design`

| Signal | 作废假设 | 只重画 |
|--------|----------|--------|
| 确认 1 起密钥进日志/Chat | 「红线够用」 | 日志管道 + messages 写入路径 + 临时冻结算集成 |
| 欠费仍被撕站事故 | S4 | hosting 与 credits 解耦检查；禁任何「欠费→unpublish」自动任务 |
| 点选失败率高且全靠 Chat | S6 补丁优先 | 去掉 visual-patch 或改为纯 iterate；credits 规则保留 |
| 产品批准无 Agent 即时 | 「可分钟级完成」 | 同步补丁路径 SLO + 收据；禁假成功 |
| 开通发信/收款 | H-a | Production 密钥强制 + publish gate 读 meta；OAuth 仍禁 |
| 队列 Redis 持续不成 | H-c 运维可接受 | 入队实现；**不**改密钥加密与不停 live |
| 余额服务要独立计费团队 | 单体账本 | 抽出 credits 服务；gate 改 RPC 且 **fail closed** 保留 |

---

## 11. Observability · `cn-backend-observability`

| 信号 | 用途 |
|------|------|
| `credits_reserve_denied` / `credits_unavailable` | 护栏与惊吓诊断 |
| `secret_paste_denied` / `secret_resolve_ok|fail`（无 name 值） | H4 |
| `visual_job_succeeded|failed` | 点选诊断 |
| 日志字段拒绝列表单测 | 防回归泄露 |
| 不记：secret 明文、ciphertext 全文、brief 全量、magic token | — |

SLO 告警：**初值待测**。暴露事件 → 人工冻结。

---

## 12. Open questions

| 问题 | Owner | Blocking? | 临时假设 |
|------|-------|-----------|----------|
| 点选是否无 Agent 即时 | 产品+前端 | 对外文案是 | 默认不写即时；补丁优先 |
| 额度单位与赠额 | 产品 | 否 | 整数 `balance_units`；文案用 remainingLabel |
| 宽限期是否另有「停托管」时钟 | 产品 | 否 | 本期永不停 live |
| secretDelete 与历史消息引用 | 工程 | 否 | 允许删；旧任务不可再 resolve |
| 是否实现 `pasteCheck` 独立端点 | 工程 | 否 | 可先内嵌在 generate/iterate |

---

## Weakest point · `cn-backend-design`

**最先碎的是机密数据面，不是流量：** Worker 为 `#` 引用集中解密，若出站 HTTP/日志/Agent 轨迹任一漏记，H4 一票否决；其次是 credits fail closed 在 PG 抖动时误伤正当构建，与「不停 live」的信任叙事并排——必须保证 hosting 路径永不 import credits 模块。

---

## Skills composed · `cn-backend-design`

`cn-backend-requirements-scoping` · `cn-backend-back-of-the-envelope` · `cn-backend-api-design` · `cn-backend-service-decomposition` · `cn-backend-data-storage` · `cn-backend-sequencer` · `cn-backend-blob-store` · `cn-backend-consistency-coordination` · `cn-backend-caching` · `cn-backend-messaging-streaming` · `cn-backend-task-scheduling` · `cn-backend-resilience-failure` · `cn-backend-content-delivery` · `cn-backend-observability` · `cn-backend-scaling-evolution` · `cn-backend-architecture-diagram`

（积木已按文件 invoke；缓存/CDN/DNS 继承 v1，本切片仅声明 credits 不进 hosting。）

---

## 实现对照（可拆 PR）

1. 粘贴检测挂 generate/iterate（无 Vault 也可先上）  
2. `secrets` 表 + 加密 CRUD + list meta  
3. Worker `secrets.resolve` + messages `secretRefs`（值不落库）  
4. `credit_accounts`/`ledger` + 入队 reserve + `creditsGet`  
5. `visual_jobs` + 白名单补丁 worker + preview CAS  
6. 日志 redactor 单测  
7. （可选）Production 密钥 + publish 读 meta 确认  

与 FE 实现顺序对齐；「v3 后端完成」= 1–6。

---

### Validation

- [x] §7 每行有 Worsens 与 breaking point  
- [x] §2 有单位与假设  
- [x] §1 具名 out-of-scope  
- [x] §8 关键依赖有降级（非只写 weakest）  
- [x] §10 ≥3 Pivot  
- [x] §4 组件挂需求/数字  
- [x] 覆盖扫描：search/counters/logs/media/IDs/SLO 已述或延期  
- [x] Decision delta 已写（相对 v1 draft 的增量设计）
