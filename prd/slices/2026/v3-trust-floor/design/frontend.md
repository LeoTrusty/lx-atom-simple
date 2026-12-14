# 前端设计 — v3-trust-floor

**status:** `draft`  
**slice-id:** `v3-trust-floor`  
**pack:** `cn-frontend-design`  
**product SoT:** 本切片 `README.md` · `rules/features.md` · `handoff.md`  
**前置：** `prd/slices/2026/v1-publish-live/design/frontend.md`（及 aligned）  
**并行：** 可与 `v2-visitor-submit` 并行；本设计不加 J4 新规则  
**不升格为协议面。** 约束产品内 **App**（密钥库 UI、额度条、Chat 粘贴闸、Studio 点选微调壳）。生成站 DOM 在预览 origin 内；访客 live 仍外源。

---

## Decision delta（相对 v1）· `cn-frontend-design`

| Prior (v1) | New (v3) | Trigger | keep \| change \| drop |
|------------|----------|---------|------------------------|
| D2 无点选 | Studio **Design 模式**：文案/颜色/字号 +「加入对话」 | 切片 C-visual / US-9 | **change** |
| D8 预览独立 origin + sandbox；无同 DOM | **保持跨 origin**；用 **postMessage 协议**选中/高亮；**不**为点选改同 origin | handoff「即时未锁」+ XSS 护栏；v1 Change-when 未要求同 DOM | **keep** 隔离 · **add** bridge |
| D12 表单未保存诚实 | 不变（J4 仍 v2） | — | **keep** |
| 无密钥 UI | Owner **密钥库** + Chat **粘贴拦截** + `#名` 引用 chip | C-keys / US-7 | **add** |
| 额度仅「暂时无法生成」文案 | Shell **剩余额度** + 耗尽 Deny；**不**把 live 标下线 | C-credits / US-credits | **change** 呈现 |
| D5 Chat SSE | 不变；点选保存走 **mutation**（短任务或 patch），**不**假装 SSE=即时 Design | — | **keep** SSE · **add** visual save |
| D6 发布人闸 FSM | 不变；生产密钥确认仅当本期出现第三方生产调用（默认不做发信） | handoff 开放题 | **keep** · optional **add** |

---

## Pass-1 决策锁 · `cn-frontend-design`

开放式两遍 Compose：下列行在 Pass-2 **默认锁定**。未写 trigger 不得静默翻盘。

| ID | Decision | 锁定理由（Clarify/Quantify） | Change it when… |
|----|----------|-----------------------------|-----------------|
| V1 | 继承 v1 路由：`/login` · `/` · `/p/:projectId`；live 仍平台子域 | 少屏；Preview≠Live | 需要可分享「仅预览」公网短链 |
| V2 | 新增 **`/settings/secrets`**（工作区密钥库）；额度在 **AppShell** 常驻可读，不单独营销页 | Owner 加密钥；全员可见「能否开工」 | 多工作区产品化后密钥/额度按工作区切换器重画 |
| V3 | 点选：**跨 origin postMessage**；App 侧栏改文案/颜色/字号；布局结构 →「加入对话」起主任务 | US-9；不做设计工具；保 XSS 边界 | 测得 postMessage 不可靠且必须同 DOM 才可交付 → 再开同 origin 洞并重做 CSP（单独决策） |
| V4 | **不对外写「即时」**；保存成功前 UI 用 `saving \| reconciling`；成功后预览可区分即可 | handoff blocking；DIFF 禁假装即时 | 产品书面批准「无 Agent 即时」且有证据 |
| V5 | 密钥 **值永不进** client store / URL / analytics / Chat 气泡；cache 只存 **元数据**（id、name、hint、env） | H4；US-7 | 企业审计要客户端持有密文（不应发生） |
| V6 | 粘贴拦截：**客户端启发式先拒** + **服务端再拒**；误伤可「仍作为普通消息」需二次确认且仍打审计标 **初值待测** | S7.1；硬拦截优先 | 误伤率高 → 收紧检测而非关掉 |
| V7 | 额度权威在 server；余额服务失败 → **fail closed 停新构建**，文案诚实，不假装无限 | Sc.1/2；草稿 09 | 有只读旁路且产品接受「未知余额仍可试」 |
| V8 | 耗尽：**Deny 新 generate/iterate/点选保存**；Studio/live **徽章与外开仍可用**；App **禁止**把 live 标成欠费下线 | Sc.3；欠费误下线=0 | 滥用白嫖托管迫使停托管（产品另开闸） |
| V9 | `#密钥名` 在 composer 为 **引用 chip**；发送 payload 只带 `secretRef`，不带值 | S7.2 | Agent 协议改成别的引用语法 |
| V10 | Design 模式仅 `preview.status=ready` 且 `!task.running`；只读角色整路径 Deny | S9.2/S9.3 | 流式局部可编被验证安全 |
| V11 | BFF 仍 skip；密钥列表 / 额度 / studio join **可并行**；Vault 页 1 GET；不把 secret 值拼进 studio-bootstrap | 关 RTT；缩小泄露面 | vault+credits 瀑布超预算再 join |
| V12 | Flags：`kill.generate` 继承；**可选** `kill.visualEdit` ops；**不是** Owner 权限 | 权限在 API | 需要对外灰度 Design |

---

## 1. Clarify — 范围与假设 · `cn-fe-requirements-scoping`

**一句话：** 在 v1 已能生成/对话改/发布的前提下，让 Owner 用密钥库按名引用凭证、全员看见额度且耗尽只停新构建、编辑者在预览里点选改短文案/颜色/字号（复杂改动进 Chat）——护栏与可用性，不测新的主价值假设。

### 假设

| # | 假设 | 若不成立 |
|---|------|----------|
| A1 | 主设备仍为笔记本浏览器；点选不以手机为主编辑面 | Design 模式 IA 重做（叠层工具条） |
| A2 | 继承 v1：单工作区、角色 Owner/Editor/Viewer、单主任务 | 多工作区 / 多任务 UI |
| A3 | 本期 **默认不做发信/收款**；Vault 仍做（防贴密钥）；Test/Production 分栏可先只做 Test | 出现生产第三方调用 → 发布人闸加「生产值」确认 |
| A4 | 点选结果只需「预览可区分」；机制可以是短任务或 preview-patch API | 产品强制无 Agent 即时 → 必须 patch API + 收据 |
| A5 | 预览 origin 仍与 App 不同站；可选中元素由预览页注入的轻量 bridge 脚本暴露（构建产物约定） | 无 bridge 的旧 revision → Design 降级提示「请重新生成后再点选」 |
| A6 | 无视觉稿：行为 AC 优先；壳跟随 v1 | 视觉轨另开 intake |

### 具名 out-of-scope（本期）

1. OAuth 连接器目录 / Stripe / Git / 自定义域 / Race / SEO/Ads  
2. 像素拖拽、间距/栅格设计工具、组件市场  
3. 完整套餐比较器、年付营销、token 级开发者账单  
4. 把密钥标 Public 当浏览器安全保证  
5. 验证码（仍随滥用触发，属 v2 轨）  
6. 多工作区产品化、SSO  
7. 对外承诺「点选即时无 Agent」  

### MVP 能力（仅 3）

| ID | 用户可观察 |
|----|------------|
| C-keys | Owner 存名称/说明/值；Chat 不见值；粘贴 token 被拒并引导密钥库；`#名` 引用 |
| C-credits | 能看到是否还能新构建；耗尽 Deny 且说明谁能处理；已发布站继续可打开 |
| C-visual | 构建完成后 Editor+ 点选改文案/颜色/字号；结构改动「加入对话」；未 Update 则 live 不变 |

**屏幕：** 继承 Login / Home / Studio；**新增** Secrets（`/settings/secrets`）；Shell 额度芯片；Studio Design 侧栏（非独立路由，可用 `?design=1`）；人闸仍 overlay。

### 旅程 × 空 / 错 / 拒

| 旅程 | flow-id | 屏幕 | Empty | Error | Deny |
|------|---------|------|-------|-------|------|
| 存密钥 | `flow-secrets-vault` | Secrets | 无条目：引导「需要时来此创建」，Chat 内不叫用户打值 | 保存失败：值不落库提示；可重试 | 非 Owner：整页/写操作 Deny |
| 引用密钥 | `flow-secrets-vault` | Studio Chat | 名称不存在：提示去创建或改名 | 下游失败：不回显值 | 粘贴疑似密钥：拦截；Viewer 不能 `#` 触发需写权限的动作（发送仍按 editor） |
| 看额度 / 生成 | `flow-credits-deny` | Shell + Studio/Home | 未消耗：显示有余量或赠额文案 | 余额服务失败：停新构建，不假装无限 | 余量 0：Deny generate/iterate/visual save；升级/找谁文案 |
| 点选微调 | `flow-visual-tweak` | Studio | 未选元素：侧栏空态；无 bridge：说明需可点选预览 | 保存失败：预览保持原样 | Viewer；`task.running`；`preview` 非 ready |

---

## 2. Quantify — UX 预算 · `cn-fe-ux-budget`

**设备/网络假设：** 同 v1（办公桌面、≈20 Mbps）。CWV 用域默认门，**不静默收紧**。

| Budget | Gate | 适用范围 | 迫使 | 出处 |
|--------|------|----------|------|------|
| LCP p75 | ≤ 2.5s | Secrets 页壳、Studio 壳（非 iframe 内） | Secrets 表勿阻塞壳；侧栏 lazy | 域默认 |
| INP p75 | ≤ 200ms | composer 键入、粘贴判定、点选高亮、颜色/字号控件 | 粘贴检测 debounce/同步启发式要轻；高频 pointer 用 ref | 域默认 |
| CLS p75 | ≤ 0.1 | 额度芯片、Design 侧栏开合、iframe | 侧栏预留宽或推开预览时固定槽 | 域默认 |
| Critical route JS | ≤ 200–300 KB gz | Studio / Secrets | `visual-edit` / `secrets-form` 拆包；bridge 不进 App 主包 | 域默认 |
| 粘贴判定 | ≤ 50ms 主线程 **初值待测** | composer `paste` | 超则 Web Worker 或只做粗规则 | 假设 |
| Vault list p95 | ≤ 800ms **初值待测** | `secretsList`（无值） | 超则分页 | 假设 |
| Credits get p95 | ≤ 500ms **初值待测** | Shell `creditsGet` | 失败 fail closed | 假设 |
| Visual save 受理 | ≤ 800ms **初值待测** | `visualPatch` 或短 task 受理 | 完成时间产品等待，非 LCP | 假设 |
| Design 模式切换 | ≤ 100ms 感知 | 开/关侧栏 + postMessage `design:enable` | 勿重载整页 | 假设 |

**RTT 故事：** Shell 并行 `me` + `creditsGet`（额度失败不挡读项目，但 **挡写构建**）。Secrets = 1 `secretsList`。Studio 仍 1 `studioBootstrap`；**不**把 secrets 值 join 进 bootstrap。Design 选中零 App RTT（postMessage）；保存 1 mutation。

---

## 3. 路由与布局 · `cn-fe-routing` + `cn-fe-architecture-diagram`

### 路由表

| Path | Auth | 角色 | 布局 | 备注 |
|------|------|------|------|------|
| `/login` | public | — | 裸 | 同 v1 |
| `/` | session | 成员 | AppShell | Home；额度芯片在壳 |
| `/p/:projectId` | session | reader+ | AppShell + Studio | 同 v1 |
| `/p/:projectId?design=1` | session | editor+ 才有意义 | Studio + Design 侧栏 | 可刷新恢复模式；viewer 忽略 |
| `/p/:projectId?gate=…` | session | Owner | overlay | 同 v1；与 `design` 互斥时 **gate 优先** |
| `/settings/secrets` | session | 全员可读壳；**写仅 Owner** | AppShell | 非 Owner：列表可空/只读说明「仅 Owner 可添加」 |
| 预览 origin | 预览凭据 | — | 生成站 + bridge | 非 App Router |
| live 子域 | 无 | 匿名 | 生成站 | 额度耗尽仍可开（托管策略） |

**Query：** `design=1`、`gate=`。  
**不进 URL：** 选中 selector、颜色草稿、密钥表单值、composer 原文含疑似密钥。

**Layout：** Root → AppShell（顶栏：工作区、**credits chip**、用户、链到 Secrets）→ outlet（Home | Studio | Secrets）。

```mermaid
flowchart TB
  Shell["AppShell + credits"]
  Home["/ Home"]
  Studio["/p/:id Studio"]
  Secrets["/settings/secrets"]
  Prev["preview origin + bridge"]
  Shell --> Home
  Shell --> Studio
  Shell --> Secrets
  Studio -->|postMessage| Prev
  Studio -->|visual save / iterate| API["App API"]
  Secrets --> API
```

---

## 4. 视图组合 / feature islands · `cn-fe-view-composition`

| Island | 变更一起 | 数据/错误停在 | 首屏 |
|--------|----------|---------------|------|
| `shell-chrome` | 工作区、账号、**credits chip** | credits 失败 → 芯片 Error + 写构建禁用 | eager |
| `shell-credits` | 剩余文案、耗尽 CTA | 仅 credits query | eager（壳内） |
| `secrets-vault` | 列表、创建/轮换/删除确认 | secrets 元数据；**表单值只在 island 本地** | Secrets 路由 eager；表单字段不清进全局 |
| `studio-chat` | 消息、SSE、**粘贴拦截**、`#` chip | messages + intercept UX | 同 v1 |
| `studio-preview` | iframe、viewport、构建中条 | preview 元数据 | 同 v1 |
| `studio-design` | Design 开关、选中摘要、文案/颜色/字号、保存、加入对话 | selection client + visual mutation | **lazy**（`design=1` 或点入口才挂） |
| `studio-publish` | 同 v1 | live | eager 条 |
| `gate-dialog` | 同 v1；可选「生产密钥名」确认（仅当产品打开发生信） | 不持 secret 值 | lazy |

**规则之三：** Chat 拦截 toast 与 Secrets 空态文案允许暂时重复；第三次再抽。  
**不做：** 连接器市场卡片可点进 OAuth、套餐比较器、拖拽画布。

Design 侧栏打开时预览区变窄：**预留几何**防 CLS。构建中：强制关闭 Design（V10），与 v1「构建中条」一致。

---

## 5. 状态归属 · `cn-fe-client-state` + `cn-fe-server-state`

### 三分

| 面 | 内容 | 刷新后 |
|----|------|--------|
| **URL** | `projectId`；`gate`；`design=1` | 恢复实体与模式 |
| **Client** | composer 草稿；**pasteInterceptPhase**；`#` 未发送 chip；Design selection（selector、tag、local drafts）；visual **interactionPhase**；secret 表单明文（仅表单挂载期） | selection 不跨项目；secret 明文 **禁止** localStorage |
| **Server cache** | me、projects、studio、messages、task、preview、live、**credits**、**secretsMetadata** | 权威；secrets **无 value 字段** |

**禁止：** 把 secret value、余额「乐观加回」、`live` 欠费下线、选中 DOM HTML 全文镜像进 Zustand。

### 域状态（server，≠ 交互相位）

| 字段 | 含义 |
|------|------|
| 继承 v1 | `preview.*` `task.*` `live.*` `membership.role` |
| `credits.remaining` / `credits.status` | `ok \| low \| exhausted \| unknown`；`unknown`=服务失败 |
| `credits.canStartBuild` | 服务端布尔；UI 仅展示 |
| `secretMeta[]` | `{ id, name, description?, env: test\|production, updatedAt }` |
| `preview.supportsVisualBridge` | revision 是否含 bridge **初值待测**（可由 bootstrap 位） |

### 新鲜度

| Family | staleTime | refetch | 备注 |
|--------|-----------|---------|------|
| `credits` | 30–60s **初值待测** | focus；build 终态后 invalidate | 失败不重试成无限 |
| `secrets` | 60s | mutation 后 invalidate | 无 value |
| `studio-bootstrap` | 同 v1 | 同 v1；visual 成功后 invalidate preview | |
| 其余 | 同 v1 | | |

### 点选保存交互 FSM（client）· `cn-fe-client-state`

| State | Event | Next | UI |
|-------|-------|------|-----|
| `idle` | 选中元素 | `editing` | 侧栏填当前值 |
| `editing` | 改本地草稿 | `editing` | 未保存徽章 |
| `editing` | 保存 | `submitting` | 控件禁用 |
| `submitting` | 2xx 且预览收据就绪 | `idle` | 刷新 iframe 或 bridge `reload`；**不**改 live |
| `submitting` | 明确 4xx/5xx | `editing` | 草稿保留；预览未变 |
| `submitting` | 超时/丢响应 | `reconciling` | 轮询 task/job；禁重复保存 |
| `reconciling` | 成功收据 | `idle` | 同成功 |
| `reconciling` | 失败/仍无 | `editing` | 按失败文案 |
| any | 关 Design / 任务开始 running | `idle` | 丢未保存须确认 **初值待测** |

「加入对话」：把 selection 上下文写入 composer（**结构化引用**，非密钥）；关 Design；走既有 `iterateStart`（主任务）。

### 粘贴拦截相位

`idle → inspecting → blocked`（引导去 Secrets）或 `idle → inspecting → allowed`（非密钥）。blocked 不调用 `iterateStart`/`generateStart`。

---

## 6. 接口交互层 / 数据获取 · `cn-fe-data-fetching` + `cn-fe-server-state`

**Facade：** 仅 `api/` 可 HTTP。Views 观察 cache + hooks。  
**BFF：** skip。  
**重试：** GET 有界；secrets create/visual save/publish **不**自动重试。  
**4xx 不重试。**

### A. Edge API catalog（本期增量；v1 ops 仍有效）

| op id | Method + path | kind | request (wire) | response (wire) | auth | notes |
|-------|---------------|------|----------------|-----------------|------|-------|
| `creditsGet` | `GET /workspaces/current/credits` | query | — | `{ remainingLabel, status, canStartBuild, whoCanTopUp? }` | member | **无**货币单价编造；失败 → status unknown |
| `secretsList` | `GET /workspaces/current/secrets` | query | — | `{ items: SecretMeta[] }` | member | **永不**含 value |
| `secretCreate` | `POST /workspaces/current/secrets` | mutation | `{ name, description?, env, value }` | `{ secret: SecretMeta }` | **owner** | value 只走此请求体；响应无 value |
| `secretRotate` | `PUT /workspaces/current/secrets/:id` | mutation | `{ value }` 或 `{ description }` | `{ secret: SecretMeta }` | **owner** | |
| `secretDelete` | `DELETE /workspaces/current/secrets/:id` | mutation | — | `204` | **owner** | 仍被引用则 409 说明 |
| `messageCreate` / iterate | 同 v1 `iterateStart` | mutation | `{ message, clientRequestId, secretRefs?: string[] }` | taskId \| 400 paste | editor+ | 服务端可拒疑似密钥明文 |
| `pasteCheck` | `POST /security/paste-check` **可选** | mutation | `{ textHash or sample }` | `{ risk }` | session | 可先纯客户端；有则增强 |
| `visualPatchStart` | `POST /projects/:id/visual-patches` | mutation | `{ revisionId, patches: [{ selector, prop, value }], clientRequestId, idempotencyKey }` | `{ jobId }` \| `{ revisionId }` | editor+ | **首选**短路径；或 |
| `iterateStart`（visual） | 同 v1 | mutation | `{ message, visualContext, clientRequestId }` | `{ taskId }` | editor+ | 当 patch API 未就绪时的降级；UI 文案不写即时 |
| `visualJobGet` | `GET /projects/:id/visual-patches/:jobId` | query | — | `{ status, preview? }` | editor+ | reconciling |

生成站 bridge **不是** App catalog（预览 origin 静态脚本）。访客 live：**无** credits/secrets 调用。

### B. Interaction map（增量）

| UI / 系统意图 | key | kind | op | enabled | stale / refetch | onSuccess | UI SoT |
|---------------|-----|------|----|---------|-----------------|-----------|--------|
| Shell 额度 | `['credits']` | query | `creditsGet` | 已登录 | 30–60s; focus; build 终态 inv | — | cache credits |
| 打开密钥库 | `['secrets']` | query | `secretsList` | secrets 路由 | 60s | — | metas |
| 创建密钥 | `['secrets','create']` | mutation | `secretCreate` | owner && form valid | 无自动 retry | invalidate secrets；**清表单值** | meta only |
| 轮换/删除 | `['secrets', id]` | mutation | rotate/delete | owner | — | invalidate | |
| Composer 粘贴 | client | — | 本地启发式 (+可选 pasteCheck) | 有 paste | — | blocked → 不发消息 | intercept phase |
| `#` 引用 | client + send | mutation | iterate/generate | editor && canStartBuild | — | secretRefs 数组 | chip ids |
| 开 Design | URL `design=1` | client | postMessage enable | editor && preview.ready && !running && canStartBuild | — | — | FSM idle |
| 选中元素 | client | — | bridge event | design on | — | — | selection |
| 保存点选 | `['visual', projectId]` | mutation | `visualPatchStart` 或 iterate | FSM submitting && canStartBuild | 无自动 retry | inv preview；收据前不绿勾 | preview |
| 调和 visual | `['visualJob', …]` | query | `visualJobGet` | reconciling | 1s 有界 | 同成功 | preview |
| 加入对话 | client → iterate | mutation | `iterateStart` | editor && selection | — | 关 design；开 SSE | task |
| 耗尽后点生成 | — | — | — | `canStartBuild===false` | — | 按钮 Deny；不 POST | credits |

**孤儿接口：** catalog 增量 ops 均有 map 行；`pasteCheck` 可选实现时可先无 UI 行但保留客户端拦截。

---

## 7. 渲染 / 包体 · `cn-fe-rendering-perf`

| 杠杆 | 本期用法 |
|------|----------|
| 路由拆包 | `secrets` / `studio-design` 独立 chunk |
| 状态下沉 | 颜色拖动、字号滑条 **不得**进 AppShell |
| iframe + bridge | 站点 JS 仍隔离；App 只收结构化选中事件 |
| LCP | Secrets：标题+空态；Studio：勿把 Design 侧栏当 LCP |
| 动效 | 侧栏开合尊重 `prefers-reduced-motion` |

---

## 8. 错误 / 空 / 降级 · `cn-fe-error-ux`

| 区域 | 关键? | 呈现 | 恢复 |
|------|-------|------|------|
| Credits unknown | 是 | 芯片「额度暂不可用」；生成/迭代/点选保存禁用 | 重试 credits；不静默放开 |
| Credits exhausted | 是 | Deny 文案 + whoCanTopUp | 充值/找 Owner；**live 外开仍可用** |
| Secrets 空 | 是 | 引导创建；Chat 拦截指向此页 | Owner 创建 |
| Secrets 写失败 | 是 | 表单错；值保留在输入框直至成功或用户清空 | 重试 |
| 非 Owner 进 Secrets | 是 | 只读说明 | 找 Owner |
| 粘贴拦截 | 是 | 阻塞发送 + 链到 Secrets | 改用 `#名` |
| Design 无 bridge | 次 | 岛内说明「当前预览不支持点选」 | 重新生成 |
| Visual 保存失败 | 是 | 预览不变；草稿保留 | 重试 / 改走 Chat |
| 构建中开 Design | 是 | 入口禁用 | 等任务结束后再开 |
| 只读点选 | 是 | blocking Deny | 仍可看预览 |
| 离线 | 否 | 同 v1 顶栏 | 不写 SW |

骨架：secrets 列表、design 侧栏。**密钥值输入不用骨架伪装已保存。**

---

## 9. 无障碍 · `cn-fe-a11y`

- 键盘：Shell → Secrets 表单 → 返回 Studio → Design 开关 → 侧栏字段 → 保存 / Esc 关闭。  
- Design 侧栏：`role="complementary"`；选中变化 `aria-live="polite"`（勿刷屏）。  
- 粘贴拦截：焦点留在 composer，错误用 `aria-describedby`，不只靠颜色。  
- 额度芯片：文本可读「还可构建」/「已耗尽」，不单靠绿/红点。  
- iframe 仍 `title` 含「预览，非已发布」；Design 开启时 title 追加「点选模式」。  
- 颜色选择器提供文本/hex 输入等价路径。

---

## 10. 安全 / 信任边界 · `cn-fe-web-security`

| 边界 | 规则 |
|------|------|
| 密钥值 | 仅 `secretCreate`/`Rotate` 请求体；响应/列表/SSE/日志/RUM **禁止**；禁止 `NEXT_PUBLIC_` 密钥 |
| Chat | 粘贴拦截 + 服务端拒明文；气泡与 transcript 无 value |
| postMessage | **严格 `event.origin === PREVIEW_ORIGIN`**；typed message；忽略未知 type；App → preview 不传 cookie/secret |
| iframe | 保持跨 origin；sandbox 维持；**不为点选改 allow-same-origin+同站**（除非 V3 Change-when 开火并重做 CSP） |
| Design bridge | 只上报 selector/安全属性子集；不把整页 HTML 回传 App（防过大 + 减 XSS 面） |
| 鉴权 | secrets 写 / visual patch / generate：服务端查角色与 `canStartBuild`；藏按钮 ≠ 授权 |
| CSRF | 同 v1 cookie 会话方案 |
| returnTo | 增加 `/settings/secrets` allowlist |
| Public 密钥 | UI 若未来标「可进前端」须显式确认文案；本期默认全私密 |

---

## 11. 可观测 · `cn-fe-observability`

| 信号 | 用途 |
|------|------|
| 继承 v1 RUM by route；加 `/settings/secrets`、`design=1` 模板 | 预算 |
| `secret_create_succeeded` / `paste_blocked` / `secret_ref_sent` | H4 护栏（**无** name/value） |
| `credits_exhausted_deny` / `credits_fetch_failed` | H5/账单惊吓诊断 |
| `visual_mode_on` / `visual_save_succeeded` / `visual_save_failed` / `visual_add_to_chat` | 点选使用率（诊断，非发布主指标） |
| 标签 | route 模板；禁止 secret 值、brief 全文、选中文本全文（可 hash） |

告警：**初值待测**。确认的密钥暴露事件 → 冻结集成（产品 pivot）。

---

## 12. Flags · `cn-fe-feature-flags`

| Flag | 类 | 默认（失败） | 评测 | 不是 |
|------|----|--------------|------|------|
| `kill.generate` | ops | fail closed | 服务端 | 额度 |
| `kill.publish` | ops | fail closed | 服务端 | Owner |
| `kill.visualEdit` | ops | **关 Design 入口** | 服务端 capabilities | 角色 |

展示用 bootstrap/`capabilities`；API 再拒。remove-by：事件结束后 14 天。

---

## 13. 缓存边界 / 10× · `cn-fe-scaling-evolution`

| 层 | 用法 | 谁失效 |
|----|------|--------|
| 继承 v1 指纹静态 / live CDN / 无 SW | 同 v1 | 同 v1 |
| App server-state | credits / secrets metas | mutation / focus |
| Design selection | 仅内存 | 关模式 / 换 project |

10× 密钥条目 → Secrets 分页。10× 点选保存 → 仍单 job/项目，不排队除非产品改单任务规则。

---

## 14. Trade-offs · `cn-frontend-design`

| Decision | Solves | Worsens | Change it when… |
|----------|--------|---------|-----------------|
| V3 跨 origin + postMessage | 保住 XSS 边界与 v1 D8 | bridge 约定；旧 revision 无点选 | 证据证明必须同 DOM |
| V4 不写即时 + FSM | 诚实；防假成功 | 用户觉得「还是要等」 | 产品批准即时且 patch 收据稳 |
| V5 值不进 cache | H4 | 轮换须重输值 | — |
| V6 硬拦截粘贴 | 降泄露 | 误伤长串 | 误伤率高则收紧规则 |
| V7/V8 额度 fail closed + 不停 live | 惊吓可控；外人链接不死 | 余额宕机也不能建 | 滥用托管成本 |
| V2 Secrets 独立路由 | 清晰 Owner 面 | 多一跳 | 证明必须 Studio 内嵌抽屉 |
| visual patch API 优先于事事 Agent | 小改成本低 | 两套写预览路径 | patch 不稳定则统一短任务 |
| Design lazy island | 主包更瘦 | 首次开 Design 略等 | Design 变默认主路径 |

---

## 15. Stress — 故障与降级 · `cn-frontend-design` + `cn-fe-error-ux` + `cn-fe-web-security`

| # | 故障 | 缓解 | 恢复 |
|---|------|------|------|
| 1 | 用户把 `sk_…` 贴进 Chat | 客户端拦截 + 服务端拒 | 引导 Secrets + `#名` |
| 2 | Owner 保存密钥 5xx | 值留在输入框；不宣称已存 | 重试；成功后清空内存 |
| 3 | 列表接口误回 value | Facade **丢弃/告警**；禁止进 cache | 后端热修；当暴露事件 |
| 4 | credits 宕机 | status=unknown；停构建 | 重试；不免费敞开放生成 |
| 5 | 额度耗尽仍点保存点选 | 按钮 Disabled + 若打到 API 则 403 | live 仍可外开 |
| 6 | postMessage 伪造 origin | 校验 PREVIEW_ORIGIN；忽略其余 | — |
| 7 | bridge 缺失 | Design 空态说明 | 重新生成带 bridge 的 revision |
| 8 | visual 保存超时 | FSM reconciling；禁双提交 | job 终态；失败预览不变 |
| 9 | 构建中点选 | 入口关；URL `design=1` 被忽略或提示 | 任务结束后再开 |
| 10 | Viewer 调 secretCreate | 403；UI 已 Deny | — |
| 11 | 加入对话丢 selection | 发送前校验 visualContext | 重选 |
| 12 | 会话过期在 Secrets 页 | 全局重登；**不**把 value 写入 return 状态 | 登录后回 Secrets **空表单** |

---

## 16. Pivot — 触发与重画范围 · `cn-frontend-design`

1. **若** 点选使用率≈0 且迭代全在 Chat → **只降级/隐藏** `studio-design`；密钥与额度不动。  
2. **若** 出现 1 起确认密钥暴露 → **冻结** Chat 附件/一切集成入口；只留 Vault + 拦截加固。  
3. **若** 账单惊吓率高 → **只重画** credits 展示（任务级「本次已用」）；不停 live 规则不动。  
4. **若** postMessage 选中不可靠 → **只重画** V3 传输（评估同 origin + CSP）；Chat/Vault 合同不动。  
5. **若** 产品批准「无 Agent 即时」→ **只重画** V4 文案 + 强制 `visualPatchStart` 收据路径；禁止假 SSE 绿勾。  
6. **若** 开通发信/收款 → **只重画** Secrets env=production + 发布 gate 确认名；OAuth 市场仍禁。  
7. **若** v2 Inbox 已上且要通知邮件 → Agent/`#` 引用走既有发送路径；J4 规则不在此切片改。

---

## Weakest point · `cn-frontend-design`

**诚实短板：** Clarify 已写明「即时未锁」与 H4 零容忍——点选若走短任务，用户体感仍像「还是在等 Agent」，诊断指标（点选率）会偏低；同时跨 origin bridge 与旧预览兼容是最先碎的交付面，容易逼团队误走同 origin 而撞开 XSS。额度 fail closed 在余额服务不稳时会误伤正当构建，与「不停 live」的信任叙事并排紧张。

---

## Skills composed · `cn-frontend-design`

`cn-fe-requirements-scoping` · `cn-fe-ux-budget` · `cn-fe-routing` · `cn-fe-view-composition` · `cn-fe-client-state` · `cn-fe-server-state` · `cn-fe-data-fetching` · `cn-fe-rendering-perf` · `cn-fe-error-ux` · `cn-fe-a11y` · `cn-fe-web-security` · `cn-fe-observability` · `cn-fe-feature-flags` · `cn-fe-scaling-evolution` · `cn-fe-architecture-diagram`

（积木已按文件 invoke，非路由表抄写。）

---

## 实现对照（可拆 PR，与切片顺序对齐）

1. Composer **粘贴拦截**（可无 Vault 完）  
2. `/settings/secrets` CRUD 元数据 UI + Owner Deny（值仅提交时）  
3. Chat `#名` chip + `secretRefs` 发送  
4. Shell **credits** + 耗尽 Deny（不停 live 文案）  
5. Studio Design：postMessage bridge + 侧栏文案/颜色/字号 + 保存 FSM  
6. 「加入对话」结构化上下文  
7. （仅当有生产第三方）发布 gate 确认 Production **名称**

对外「v3 前端完成」= 1–6；第 7 步按产品开关。
