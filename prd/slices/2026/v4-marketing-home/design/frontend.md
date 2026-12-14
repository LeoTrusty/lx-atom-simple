# 前端设计 — v4-marketing-home

**status:** `draft`  
**slice-id:** `v4-marketing-home`  
**pack:** `cn-frontend-design`  
**product SoT:** 本切片 `README.md` · `rules/features.md` · `handoff.md`  
**不升格为协议面。** 继承 v1 App 契约（登录 / 生成 / Studio）；本文只约束**品牌门面**与「门面 → 现创作页」交接，不重开 Chat/预览/发布设计。

---

## Pass-1 决策锁 · `cn-frontend-design`

开放式两遍 Compose：下列行在 Pass-2 **默认锁定**。未写 trigger 不得静默翻盘。

| ID | Decision | 锁定理由（Clarify/Quantify） | Change it when… |
|----|----------|-----------------------------|-----------------|
| D1 | **路由拆分：** `/` = 营销首页；**`/home` = 现创作页**（迁入现 `app/page.tsx` 行为）；`/about` 薄关于；`/login`、`/p/:projectId` 不变 | 产品锁「营销框 → 现编程页」且今日 `/` 已是创作页，必须拆开否则双首页 | 交付坚持独立营销子域且同仓不再挂 `/` |
| D2 | Hero **保留输入**；提交 → `setBriefDraft` + `router.push('/home')`；**可选** `sessionStorage` 备份；**禁止**超长 brief 塞 query | 必须带文案；URL 有长度与隐私问题 | brief 常跨设备恢复失败且产品要求深链草稿 |
| D3 | **无过渡页/过渡动效**；营销与 `/home` 硬切 | 产品显式禁过渡设计 | H-M1&lt;8% 且归因于「跳变过硬」 |
| D4 | **样式 = shadcn Blocks** + 现 `components/ui`；**Tailwind v4** 同仓升级 | 产品已锁；与 Radix/CVA 同源 | 升级失败 → 暂留 v3 只抄块结构（产品 Decision 已写回退） |
| D5 | 营销面 **零新 API / BFF=skip**；列表/新闻静态或省略 | 产品禁新接口 | 列表成转化主因且有稳定数据源 |
| D6 | 未登录：营销提交仍进 `/home` 带 brief；登录/生成错态 **沿用现 Home** | handoff 临时假设 | 产品改「先强制 `/login?redirect=/home`」 |
| D7 | 顶栏极简：Logo·关于·登录/注册；**不装**模板/发现/mega-menu | 产品 OOS | 内容 owner 到位再加页 |
| D8 | 远程权威仍只在创作/Studio；营销 **无 server cache 实体** | 无营销远程资源 | 接入 Discover 列表后再开 query |
| D9 | 模块化单体；营销路由独立拆包；**不做**微前端/独立营销仓 | 1 小队 | 两团队发布互相阻塞 |
| D10 | Flags：可选「营销首页」kill 回旧创作占 `/`；**不是**权限 | ops | 需要对外 A/B 多变体门面 |

---

## 1. Clarify — 范围与假设 · `cn-fe-requirements-scoping`

**一句话：** 公开访客在品牌首页看懂产品，在 Hero 输入想法后进入**现有**创作页继续生成；本期不新建营销后端。

### 假设

| # | 假设 | 若不成立 |
|---|------|----------|
| A1 | 主设备：桌面/笔记本浏览营销页；手机可读但非主优化面 | 重做移动顶栏与 Hero 输入 |
| A2 | 中文单语；文案自有，不对标数字做承诺 | 加 locale 路由 |
| A3 | `frontend/app` 可升 Tailwind v4；Studio 同仓跟随 | 营销与 App 双 Tailwind（产品已拒为默认） |
| A4 | 现 `page.tsx` + `briefDraft` store 可迁到 `/home` 少改行为 | 创作入口行为回归 → 冻结迁移 diff |
| A5 | 无独立设计稿：IA 来自 `prd/drafts/ui` + Blocks 默认皮肤 | 视觉轨另开 intake |

### 具名 out-of-scope（本期）

1. 新营销 BFF / Discover / 模板列表 API  
2. CMS、新闻动态源、多语言产品化  
3. 整页模板 fork、Tailwind Plus / Framer / Webflow / GWD  
4. 营销→创作过渡页/过渡动效；营销页内直接 `projectCreate`/`generateStart`  
5. 八 Agent 墙、mega-menu、计费真源、Enterprise 询价后台  
6. 重做 Studio / SSE / 发布人闸（仍见 v1 `design/frontend.md`）

### MVP 屏幕（2–4）

| 屏幕 | 能力 |
|------|------|
| Marketing Home `/` | C1 Blocks 裁剪首页 + Hero 输入提交 |
| Create Home `/home` | C2 现创作页（迁码）；接 brief |
| About `/about` | C3 静态薄关于 |
| （既有）Login / Studio | 链入；行为不重设计 |

### 旅程 × 空 / 错 / 拒

| 旅程 | 屏幕 | Empty | Error | Deny |
|------|------|-------|-------|------|
| J1 `flow-marketing-home` → `flow-enter-studio` | `/` → `/home` | 营销可独立打开；Hero 空：不跳或就地提示 | 导航失败可见；`/home` 生成/登录错沿用现页 | 无（公开营销） |
| J2 `flow-marketing-about` | `/about` | 无新闻：不装假列表 | 静态资源失败：整页可回退纯文 | N/A |
| J3 导航诚实 | 顶栏/页脚 | 未做项**不出现** | 外链失败交浏览器 | 禁止链到半成品「模板/发现」 |

---

## 2. Quantify — UX 预算 · `cn-fe-ux-budget`

**产品类：** 营销着陆（`/`、`/about`）+ 既有认证创作（`/home`）。  
**设备/网络：** 桌面、≈20 Mbps、中端本；营销页按 CWV **域默认门**，不静默收紧。

| Budget | Gate | 适用范围 | 迫使 | 出处 |
|--------|------|----------|------|------|
| LCP p75 | ≤ 2.5s | `/`、`/about` | Hero/主视觉勿 `loading=lazy`；关键 CSS；少字体 | 域默认 |
| INP p75 | ≤ 200ms | Hero 输入、提交跳转 | 提交处理器轻；跳转前只写 store | 域默认 |
| CLS p75 | ≤ 0.1 | Blocks 图文区 | 预留高宽/骨架槽 | 域默认 |
| Critical route JS | ≤ 200–300 KB gz | `/` 营销包 | 勿把 Studio/assistant-ui 打进营销首包 | 域默认 |
| Preconnect | ≤ 2 | 仅必要（如字体）；**无**营销 API | 禁止预连 Discover | 域默认 |
| Hero→`/home` 可交互 | ≤ 300 ms **初值待测**（同文档导航） | 提交后 | 禁止中间 loading 路由 | 假设 |
| `/home` 首屏 API | 沿用 v1：session + projects | 创作页 | 不在营销页预拉 | v1 |
| brief 携带 | store 同步；sessionStorage 备份 ≤ 32 KB **初值待测** | 交接 | 超长截断并提示 | 假设 |

**RTT 故事：** 营销首屏 = **0** 业务 API（静态/RSC 文案）。进 `/home` 后才打 v1 `me` / `projects`。BFF=skip。

---

## 3. 路由与布局 · `cn-fe-routing`

```text
/                     → MarketingLayout + MarketingHome（公开、可索引）
/about                → MarketingLayout + About（公开）
/home                 → AppShell + CreateHome（现 page.tsx 迁入）
/login                → 公开（既有）
/p/[projectId]        → Studio（既有）
```

| 规则 | 选择 |
|------|------|
| 布局 | `MarketingLayout`（极简顶栏+页脚）与 `AppShell`（创作）分离 |
| URL 状态 | 营销无分享型筛选；brief **不**默认进 query |
| 认证 | `/` `/about` 无 Edge 强制登录；`/home` 保持现页「可看、生成时再拒」 |
| SEO | `/` `/about` 要有 title/description；`/home` 可 `noindex`（工具页） |
| 滚动 | 营销默认浏览器恢复；进 `/home` 滚顶 |

**重定向：** 旧书签若期望「打开站 = 创作」——可选短期 `/` 对已登录用户仍显示营销（产品：门面优先），不自动踢到 `/home`，除非后续 Pivot。

---

## 4. 视图组合 · `cn-fe-view-composition`

| 层 | 内容 |
|----|------|
| Layout | `MarketingHeader`（Logo→`/`，关于，登录/注册）· `MarketingFooter` |
| Feature islands（`/`） | `HeroPrompt`（输入+提交）· `ShowcaseStatic`（能构建什么）· `TrustStrip`（数字 **或** Logo 择一）· `ValuePoints` · `FaqAccordion` · `BottomCta` |
| Feature（`/about`） | `AboutStatic` 单列文案 |
| Primitives | shadcn：`Button` `Input`/`Textarea` `Accordion` 等；**Blocks 作截面参考，落盘到 feature 目录** |
| `/home` | **迁入**现文件结构；不包 MarketingLayout |

Below-fold：Showcase/FAQ/Footer 可懒挂；**Hero 不可懒**。

---

## 5. 状态归属 · `cn-fe-client-state` + `cn-fe-server-state`

### 三分

| 面 | 归属 | 内容 |
|----|------|------|
| URL | routing | `/` `/about` `/home`；无 brief query（默认） |
| Client | zustand `studio-ui.briefDraft` + 营销本地 `heroDraft`（可非受控再提交时写入） | 输入草稿；空提交校验相位 |
| Server cache | **营销无**；`/home` 起沿用 v1 `me` / `projects` | — |

### 交互相位（营销提交，≠ 域状态）

| 状态 | 事件 | 下一态 |
|------|------|--------|
| `idle` | 输入 | `editing` |
| `editing` | 提交且非空 | `handoff` → navigate `/home` |
| `editing` | 提交且空 | `invalid`（就地提示） |
| `invalid` | 再输入 | `editing` |
| `handoff` | 到达 `/home` | （创作页自有相位；营销卸载） |

**禁止**把 `project.status` / 生成任务态写进营销 store。

### `/home` 接 brief

1. 营销提交：`setBriefDraft(text)` → `sessionStorage.setItem('atoms.briefDraft', text)`（可选）→ `push('/home')`  
2. `/home` mount：若 `briefDraft` 空则读 sessionStorage 填入一次并清备份  
3. 现 textarea 继续绑 `briefDraft`

---

## 6. 接口交互层 · `cn-fe-data-fetching`

**BFF = skip。** 营销首屏无远程业务 IO。下列 catalog 仅覆盖**交接后仍会碰到的既有边**（不新开 path）；实现不得在营销页调用 generate。

### A. Edge API catalog

| op id | Method + path | kind | request | response | auth | notes |
|-------|---------------|------|---------|----------|------|-------|
| — | — | — | — | — | — | **营销 `/` `/about`：无业务 op** |
| `me` | （既有） | query | — | 用户 | cookie | 仅 `/home`+ 之后 |
| `projectsList` | （既有） | query | — | 列表 | cookie | 同 v1 |
| `projectCreate` | （既有） | mutation | brief | projectId | cookie | **仅创作页**，非营销 |
| `generateStart` | （既有） | mutation | projectId, brief | task | cookie | 同左 |

### B. Interaction map

| UI / 系统意图 | key | kind | → op | enabled | stale / refetch | onSuccess | UI SoT |
|---------------|-----|------|------|---------|-----------------|-----------|--------|
| 打开营销首页 | — | — | 无 | — | — | — | 静态/RSC props |
| Hero 提交跳转 | — | client | 无 HTTP | `heroDraft.trim()` | — | 写 `briefDraft` + navigate | client |
| 打开 `/home` | `["me"]` | query | `me` | 挂载 | 沿用 v1 | — | RQ |
| 已登录列项目 | `["projects"]` | query | `projectsList` | `me` 成功 | 沿用 v1 | — | RQ |
| 创作页生成 | `["generate", projectId]` | mutation | `projectCreate`→`generateStart` | brief 非空 | — | invalidate projects；push `/p/:id` | 现页 |

Views **不得** `fetch`；继续走既有 `@/api/client` facade。

---

## 7. 渲染 / 错误 / a11y / 安全 · `cn-fe-rendering-perf` + `cn-fe-error-ux` + `cn-fe-a11y` + `cn-fe-web-security`

| 面 | 本期约定 |
|----|----------|
| 渲染 | 营销与 Studio **分包**；Hero 同步；下方 island 可 `dynamic`；字体 ≤2 族 |
| 错误 | Hero 空提交：输入旁文案；`/home` 错态不改；About 无「加载失败重试转圈」装动态 |
| Empty | 信任墙缺内容则藏整块；禁止空 Logo 墙转圈 |
| a11y | Hero：label 关联 textarea；提交可键盘；FAQ 用 Accordion 键盘；跳转后焦点到 `/home` 主标题或 brief |
| 安全 | brief 仅进自有 origin store/storage；**不**进第三方脚本；营销无 `dangerouslySetInnerHTML` 用户稿；登录链保持 HttpOnly cookie（v1） |
| XSS | 静态营销文案可信；用户 brief 只作文本绑 value，禁止当 HTML 插入营销 DOM |

---

## 8. 可观测 · `cn-fe-observability`

| 信号 | 用途 |
|------|------|
| `marketing_hero_submit` | H-M1 领先（非空提交） |
| `marketing_arrive_home` | 进编程页（outcome 近似） |
| `/` LCP / INP 字段 | 预算 |
| 客户端 error + release | 门面回归 |

无后端漏斗时，至少 console-free 自定义事件或现有分析钩子；**缺事件则 H-M1 不可裁决**（产品 Weakest）。

---

## 9. 结构示意 · `cn-fe-architecture-diagram`

```mermaid
flowchart LR
  subgraph public [公开]
    M["/ 营销 Blocks"]
    A["/about"]
  end
  subgraph app [既有 App]
    H["/home 创作页 迁码"]
    L["/login"]
    S["/p/:id Studio"]
  end
  M -->|"setBriefDraft + push"| H
  M --> A
  M --> L
  H -->|生成成功| S
  H -->|未登录生成| L
```

---

## Decision · `cn-frontend-design`

| Decision | Solves | Worsens | Change it when… |
|----------|--------|---------|-----------------|
| `/` 营销 · `/home` 创作 | 满足产品跳转锁且不毁现创作页 | 旧「打开根路径=创作」习惯变 | 独立营销域上线且根路径不再承担品牌 |
| brief 走 store(+sessionStorage) 非 query | 长文案、少泄露 | 跨浏览器设备不恢复 | 产品要可分享草稿链接 |
| 营销 0 API | 无契约风险 | 无动态列表 | 列表转化证据出现 |
| Blocks + TW v4 | 与 UI 库对齐 | 一次升级成本 | 升级失败回退 v3 抄结构 |

---

## Stress — 故障与降级 · `cn-frontend-design` + `cn-fe-error-ux`

| 故障 | 缓解 |
|------|------|
| Tailwind v4 升级打断 Studio | 分支升级；失败则营销暂 v3 类名兼容，不双运行时 |
| brief 提交后 store 丢失（极端） | sessionStorage 备份；仍空则 `/home` 空 brief 可再填 |
| 用户书签 `/` 期望创作 | 顶栏/Hero 明确「开始」；可选已登录提示链到 `/home` |
| 营销包误打入 assistant-ui | 路由级拆包 + bundle 预算门禁 |
| 外链/静态图 404 | 藏块；不挡提交 |
| 分析事件未接 | 上线清单必勾；否则不宣称 H-M1 可测 |
| 未登录在 `/home` 点生成 | 现页错误文案；不在营销页预鉴权弹层（D6） |

---

## Pivot — 触发与重画范围 · `cn-frontend-design`

| 若信号… | 只重画… |
|---------|----------|
| H-M1&lt;8% | Hero 文案/输入占位/主按钮；不先加 API |
| brief 大量丢失工单 | 携带改 query 短链或强制 login 再回 `/home` |
| TW v4 升级阻塞发布 | 回退 v3 + Blocks 结构抄写 |
| 需强制登录才进创作 | D6 → 提交改 `login?redirect=/home` 并暂存 brief |
| 列表成为主转化 | 新开切片接列表契约；本设计 D5/D8 |

---

## Weakest · `cn-frontend-design`

**Clarify 张力：** 根路径今日是创作页，改成营销后必须迁 `/home`——迁码回归与「brief 必达」同为上线最大风险；再叠加 H-M1 埋点未定，切片可能「看起来上了官网」却无法证伪。

---

## Skills composed · `cn-frontend-design`

`cn-fe-requirements-scoping` · `cn-fe-ux-budget` · `cn-fe-routing` · `cn-fe-view-composition` · `cn-fe-client-state` · `cn-fe-server-state` · `cn-fe-data-fetching` · `cn-fe-rendering-perf` · `cn-fe-error-ux` · `cn-fe-a11y` · `cn-fe-web-security` · `cn-fe-observability` · `cn-fe-architecture-diagram` · `cn-frontend-design`

---

## Decision delta · `cn-frontend-design`

Greenfield `design/frontend.md`（本切片此前无前端定稿）。

| Decision | Prior | New | Trigger | Action |
|----------|-------|-----|---------|--------|
| 根路径职责 | v1：`/` = 创作 | `/` = 营销；创作 = `/home` | v4 handoff 交 frontend 拆路 | ADD |
| Hero 交接 | 产品锁跳转 | store + 可选 sessionStorage；无过渡页 | 产品确认 | ADD |
| 样式栈 | 产品锁 | Blocks + TW v4 写入实现序 | 产品确认 | ADD |
