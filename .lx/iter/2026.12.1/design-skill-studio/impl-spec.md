# impl-spec · design-skill-studio

| 字段 | 值 |
|------|-----|
| iteration | `2026.12.1` |
| change_id | `design-skill-studio` |
| handoff gate | **`ready-impl`** |
| product SoT | 用户认可设计：会话=Project；`designSkillId`；默认 clean；只改设置+可选快捷重生；首页选 skill；去 `/home`；详情切历史会话 |
| Map | 既有 `flow-studio-chat` / `flow-studio-preview`；本 change 新增/改写触达行见 Write-point |

---

## Router

| 项 | 内容 |
|----|------|
| Primary type | **iterate** |
| Surface split | Agent skills + BE Project 字段/API + FE 营销/Studio |
| Human-gate density | Medium（路由职责变更 + schema） |
| Named OOS | 见 `meta.md` |

---

## Project context R0

| Role | 状态 |
|------|------|
| Constitution | `AGENTS.md` retain；不升格 standing |
| Map | 已有 studio 行；营销 `/`→`/home` 将被本 change 改写为 `/`→`/p/:id` |
| Status | agent 生成 HTML 无主题；runner 已预传 `designSkillId` 但 schema/agent 未齐 |
| Ledger | 默认 skill=`clean`；换风格不自动重跑 |

**Flows：**

| flow-id | Surfaces |
|---------|----------|
| `flow-marketing-home` | `/` Hero：brief + skill 选择 → create+generate → `/p/:id` |
| `flow-enter-studio` | 同上直达详情（删除 `/home` 创作页） |
| `flow-studio-design-skill` | Studio chip + 选盘；PATCH `designSkillId`；可选快捷 iterate |
| `flow-studio-session-switch` | 详情侧栏/顶栏历史 Project 列表切换 |

---

## Autonomy contract

| Dimension | 本 change |
|-----------|-----------|
| Retry cap | 2 |
| Evidence | local build + backend unit/e2e 能跑则跑 |
| Blast-radius | agent + backend + frontend/app |
| Stop-after | **verify**（iterate continuum） |
| Write-point | Verify PASS 后 Map 补/改 flow 行；Review 另开 |
| auto_ship | **forbidden** |

---

## Phase 0 — Capability map

| module-id | responsibility | depends-on |
|-----------|----------------|------------|
| `agent-design-skills` | 拷贝 TypeUI skills；catalog 白名单；`createImplementer` 注入 systemPrompt；默认 clean | — |
| `be-design-skill-api` | Prisma `designSkillId`；create/PATCH/studio 读写；非法 id 400；runner 读项目字段（已有传参对齐） | `agent-design-skills` |
| `fe-design-skill-ui` | catalog + Dialog 选盘；Hero 与 Studio chip；PATCH/创建带 id | `be-design-skill-api` |
| `fe-home-to-studio` | `/` 提交：create(+skill)+generate → `/p/:id`；删除 `/home`；导航改链 | `fe-design-skill-ui` |
| `fe-session-switcher` | Studio 历史会话列表（projectsList）切换；当前项高亮 | `fe-home-to-studio` |

**Build order：** 上表自上而下。

---

## ASSUMPTIONS

| # | 假设 | 若不成立 |
|---|------|----------|
| A1 | 会话配置挂在 Project 足够（非独立 Conversation 实体） | 另开模型切片 |
| A2 | 预览图外链 raw.githubusercontent.com 可访问 | 选盘退化为纯文字卡片 |
| A3 | 无 key stub 构建可不消费 skill 视觉（仅 agent 真跑注入） | 可后补 stub token 染色 |
| A4 | 删 `/home` 后「工作台」链到最近项目或登录后 projects 空态进 `/` | Ask：若需保留列表页另开 |

---

## Acceptance criteria

### AC-1 · Skills 资产与注入（`agent-design-skills`）

- **Intent：** agent 生成遵循选定设计系统，不再只有灰白无主题默认。  
- **Success：** `packages/agent/skills/design/<id>/SKILL.md` 存在（含 `clean`）；`createImplementer` 将白名单 skill 拼入 `systemPrompt`；缺省/`null`→`clean`；未知 id 回退 `clean`（调用方应已校验）。  
- **Verify：** agent `pnpm build`；单测或脚本断言 prompt 含 clean foundations 关键字。

### AC-2 · Project 字段与 API（`be-design-skill-api`）

- **Intent：** 每会话独立 `designSkillId`，原缺口补齐。  
- **Success：** 列 `design_skill_id` 可空；`POST …/projects` 接受可选 `designSkillId`（默认 clean 或 null→运行当 clean）；`PATCH /projects/:id` 可改 `designSkillId`（及既有 name）；`GET …/studio` 的 `project` 回显该字段；非法 id → 4xx。  
- **Verify：** backend build；unit/e2e 覆盖 create/patch/studio 字段（能跑则跑）。

### AC-3 · 选盘 UI（`fe-design-skill-ui`）

- **Intent：** 用 typeui 预览图选策略，可外链看效果。  
- **Success：** 首页 Hero 与 Studio 均可打开选盘；缩略图+名称；「效果预览」开 typeui 链接；Studio running 时只读；换选仅 PATCH，不自动 generate。  
- **Verify：** `frontend` build；代码路径存在 chip/picker。

### AC-4 · 首页直达详情（`fe-home-to-studio`）

- **Intent：** 去掉 `/home` 中转。  
- **Success：** `/` 非空提交：登录态下 `projectCreate`（含 skill）+ `generateStart` 后 `push(/p/:id)`；未登录仍可先去登录再续；路由 `/home` 删除或 308/redirect 到 `/`；营销文案不再写「进 /home」。  
- **Verify：** app build 路由表无独立创作 `/home`（或仅 redirect）；Hero 调用链无 `/home` push。

### AC-5 · 历史会话切换（`fe-session-switcher`）

- **Intent：** 详情页可切换本 workspace 历史 Project。  
- **Success：** 可见列表（名称/更新态）；点击切换 `/p/:id`；当前高亮；不破坏 Chat/Preview。  
- **Verify：** 组件挂在 `/p/[projectId]`；手工或 build 通过。

### AC-6 · 换风格策略（横切）

- **Intent：** 只改设置 + 可选快捷重生。  
- **Success：** PATCH 成功后有提示；可选按钮预填 iterate「按当前视觉策略重做视觉…」；默认不入队。  
- **Verify：** 代码审查/交互路径存在。

---

## Always / Ask-first / Never

| | |
|--|--|
| Always | 白名单 id；默认 clean；换风格不自动重跑；auto_ship forbidden |
| Ask-first | 镜像全部 PNG；强制 301 永久保留 `/home` |
| Never | 同 run 自称独立 review；把 skill 全文塞进用户 message |

---

## Proof kinds

| AC | proof |
|----|-------|
| AC-1 | agent build + 注入单测/脚本 |
| AC-2 | backend build + 测试 |
| AC-3–5 | frontend build + 路由/组件存在性 |
| AC-6 | 实现路径 citation |
