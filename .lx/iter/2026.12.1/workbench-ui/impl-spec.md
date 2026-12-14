# impl-spec · workbench-ui

| 字段 | 值 |
|------|-----|
| iteration | `2026.12.1` |
| change_id | `workbench-ui` |
| handoff gate | **`ready-impl`** |
| research SoT | `.steward/explore/out/workbench-chat-preview/landscape-brief.md` |
| design / protocol | `docs/protocol/frontend/ui.md` · notes Chat 套件锁定 assistant-ui |
| Map | `docs/MAP.md` 空表；拟定 flow 见下；Verify PASS 后写点 A |

---

## Router（`cn-ai-dev-change-router`）

| 项 | 内容 |
|----|------|
| Primary type | **iterate** |
| Secondary | research 已完成，不并入做功 |
| Recipe after prefix | Phase-0 capability-map → impl-spec → task-slice → impl-loop → verify →（独立）review |
| Human-gate density | Low–medium：布局/聊天接线；无 irreversible |
| Escalation | 不 `cn-product-*`；不整包 deepseek UI |

**Named OOS：** 见 `meta.md`。

**Surface split：** 仅 **FE App**（`frontend/app`）。Backend = gap 非本 change（Code 侧不新开 blob list API）。

| Step | Receives | Owns | Produces |
|------|----------|------|----------|
| project-context R0 | AGENTS / MAP / STATUS / explore | 读集 | 本文件 §Project context |
| autonomy-contract | continuum verify | stop-after | §Autonomy + meta |
| impl-spec | LandscapeBrief | AC / 模块序 | **本文件** |

---

## Project context R0（`cn-ai-dev-project-context`）

| Role | 状态 |
|------|------|
| Constitution | `AGENTS.md` retain；本 change **不**改 |
| Map | 空表 — empty；禁止愿望填锚点；Verify 后写点 A |
| Status | Studio/Chat 已有海滩实现；气泡非 AI 样式；壳 `max-w-6xl` — retain 事实 |
| History | notes 已定 assistant-ui；explore 无 Adopt |

**拟定 beachhead Flows：**

| flow-id | Surfaces（kind） |
|---------|------------------|
| `flow-studio-chat` | route `/p/[projectId]` · feature `studio-chat`（消息/SSE/发送） |
| `flow-studio-preview` | 同路由 · preview iframe / Code 只读 / viewport / Resizable |

**Ledger：** AGENTS standing **retain**。

---

## Autonomy contract（`cn-ai-dev-autonomy-contract`）

| Dimension | 本 change |
|-----------|-----------|
| Human-gate count | Spec 随 iterate 续跑；Review 独立会话 |
| Retry cap | 2 |
| Evidence level | local → verify claim built |
| Blast-radius | `frontend/app` + 可选 dep `react-resizable-panels` |
| Review level | L1–L2（Studio 回归） |
| Irreversible list | **无** |
| Stop-after | **verify**（`/lx-iterate`） |
| Write-point plan | Spec none；Verify PASS → **A** Map 两 flow；Review **B** Status |
| Read plan | R0 本文件；R2 Build；R3 Verify |

`auto_ship: forbidden` · Author 自 PASS 禁止 · 本 run **不**做独立 `lx-review`。

---

## Phase 0 — Capability map

| module-id | responsibility | depends-on |
|-----------|----------------|------------|
| `studio-shell-layout` | Studio 全宽壳；Chat\|Preview 可拖分栏（shadcn Resizable 族） | — |
| `studio-chat-aui` | 接线 assistant-ui ExternalStore + 头像 + Markdown；保留现有 iterate/SSE 权威 | `studio-shell-layout` |
| `studio-preview-tabs` | Preview\|Code 切换；Web=iframe；Code=只读拉 preview HTML；viewport 保留 | `studio-shell-layout` |

**Build order：** `studio-shell-layout` → `studio-chat-aui` ∥ `studio-preview-tabs`（写集：page 共享则串行收口）

---

## ASSUMPTIONS

| # | 假设 | 若不成立 |
|---|------|----------|
| A1 | 现有 Nest `messages` + SSE 可继续作权威；assistant-ui 用 ExternalStore 挂载即可 | 退回自拼气泡但仍须 Markdown+头像 |
| A2 | Code 只读 `previewUrl` 文本足以演示切换；无需新 list API | 标 DONE_WITH_CONCERNS；开后续 change |
| A3 | `/home` 仍用 constrained `AppShell`；仅 Studio 流体宽 | 若 home 也挤 → 另议 |
| A4 | 加 `react-resizable-panels` 符合 protocol「同族补件」 | Ask-first 换纯 CSS 分栏 |

---

## Capability restatement

创作者在 Studio 工作台看到 **AI 风格对话**（头像 + Markdown）与 **可加宽的预览区**，并可在 **网页预览 / 源码** 间切换，而不引入新聊天框架或 deepseek 整包 UI。

**Goal：** 落地三模块；支撑手动/构建验收。  
**flow-ids：** `flow-studio-chat` · `flow-studio-preview`

---

## In scope / Out of scope

### In scope

- Studio 流体布局 + Resizable Chat\|Preview  
- assistant-ui runtime 接线（ExternalStore）+ 头像 + 助手 Markdown（sanitize）  
- Preview \| Code Tab；Code 显示当前 preview 文档源码（只读）  
- 保留桌面/窄屏 viewport、发布人闸、SSE/停止行为  

### Out of scope

- 见 `meta.md` OOS  

### V2 deferred

- revision 多文件树 + Document Preview 级渲染器注册表（缺 API）  

---

## AC

| id | intent（WHAT） | success（可观测） | verification | flow-id |
|----|----------------|-------------------|--------------|---------|
| AC1 | Studio 内容区不再被 `max-w-6xl` 卡死 | `/p/:id` 主网格可用视口宽度接近全宽（相对 `/home` 明显更宽） | 手工对照 + 代码审 `AppShell`/`page` | `flow-studio-preview` |
| AC2 | Chat\|Preview 可拖分栏 | 桌面宽下拖动手柄改变两侧宽度；窄屏不强制双栏可叠 | 手工 + 组件存在 | `flow-studio-preview` |
| AC3 | 对话呈 AI 列表样式 | 用户/助手有区分头像；助手 body 渲染 Markdown（标题/列表/代码块可见） | 手工发一条含 `**bold**` 或代码围栏；或组件单测/截图 | `flow-studio-chat` |
| AC4 | 仍走现有 iterate/SSE | 发送调用 iterate；运行中可见流式/计划；停止可用 | 手工或 e2e 若环境有 | `flow-studio-chat` |
| AC5 | Preview\|Code 可切换 | Tab 切到 Code 显示 preview HTML 源码文本；切回 iframe | 有 ready preview 时手工 | `flow-studio-preview` |
| AC6 | 不引入禁列框架 | 无 CopilotKit/TipTap；依赖仅同族 Resizable 可选 | `package.json` 审 | — |

---

## Capability constraints

| 类 | 内容 | 标注 |
|----|------|------|
| business | Preview ≠ Live 文案保留；构建中条保留 | fixed |
| trust | Markdown 须 sanitize；iframe sandbox 不放宽到危险 flag | fixed |
| states | preview ready / none；task running；Code 加载失败可提示 | fixed |
| rollout | FE only | fixed |
| failure | Code fetch 失败显示错误，不假源码 | fixed |

**Always：** 消息权威仍在 API；营销路由不 import Studio chat。  
**Ask-first：** 改 protocol 栈锁；新开 blob list API。  
**Never：** 富文本编辑器；整包 deepseek UI；auto_ship。

---

## Contract touchpoints

| SoT | 证据 |
|-----|------|
| `GET …/messages` + iterate/SSE（既有） | Studio 行为回归 |
| `preview.previewUrl` hosting GET | Code 只读源 |

---

## Open questions

| # | 问题 | owner | blocking? |
|---|------|-------|-----------|
| Q1 | Code 是否以后要多文件树 | 产品 | 否（V2） |

---

## Evidence class

local（`pnpm` lint/build + 手工 AC；verify_before 无强制 e2e）

## Handoff gate

`ready-impl`
