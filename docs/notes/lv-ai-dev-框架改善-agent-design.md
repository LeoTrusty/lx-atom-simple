# lv-ai-dev 快发框架 · Agent Design 加强与改善点

**status:** `notes`（unmanaged，非协议面 / 非正式 slice）  
**日期:** 2026-12-14  
**语境:** 目录/`lv-ai-dev` 驱动的快发框架已可跑通 **全流程开发**（align → spec → build → verify；review 多仍停在「待独立会话」）。下一步重心：**加强 agent design**，并把下列框架摩擦做成可验证改善。

**what/why：** 记清「能用」与「设计面仍薄」的分界；列出可动手的框架改善项与验收方式（含 token 对比），避免口头清单散落。

---

## 现状判断

| 面 | 判断 |
|----|------|
| 流程闭环 | 本仓 `.lx/iter/2026.12.1/*` 已多次走完 Spec → Build → Verify；`STATUS` / `review.md` 普遍写「待独立 `lx-review`」 |
| Agent design | 产品/实现能落地，但 **agent 侧设计契约、读集、阶段钩子、评审规则** 仍偏薄，需单独加强 |
| 产物形态 | change 之间 `slices` / `tasks` / `impl-spec` 厚度与拆分习惯不一致，影响后续 agent 读集与 token |

**本笔记不宣称：** 框架已「设计完备」；不升格 standing/protocol。

---

## 改善点清单

### 1. `slices.md` ↔ `tasks.md`：要不要拆分

**触达样例：** `.lx/iter/2026.12.1/v**/slices.md` · 同目录 `tasks.md`（若有）

| 模式（本仓已出现） | 例 | 特点 |
|-------------------|----|------|
| **合表** | `v1-publish-live`：任务列在 `slices.md`，**无**独立 `tasks.md` | 单文件；大 change 时 slices 兼进度表（~40 行） |
| **双文件** | `design-skill-studio` / `v4-marketing-home` / `marketing-nav-header`：`slices` 粗序 + `tasks` 细表 | 读两处；小 change 易重复 |
| **极薄** | `studio-composer-layout`：双文件各数行 | 拆分收益接近零 |

**待决问题（agent design）：**

1. 规则是否钉死：**module 序 → `slices.md`；可执行 task 行 → `tasks.md`**，禁止把 DONE 进度只写在其一？
2. 小 change（≤2 task）是否允许 **只留 `tasks.md`**，`slices` 省略或一行指针？
3. Build agent 的强制读集：只读 `tasks`、还是 `slices+tasks` 都 ingest（直接决定 token）？

**建议验证：** 选一个已完结小 change + 一个大 change，用「只读 tasks」vs「双读」各跑一轮 dry 读集，记输入 token / 是否丢 depends-on·checkpoint。

---

### 2. `v1-publish-live/impl-spec.md`：架构图与「现在确认」

**路径：** `.lx/iter/2026.12.1/v1-publish-live/impl-spec.md`（~260 行）

**已有：** Router / R0 context / Autonomy / Phase-0 capability map / AC / constraints / contract touchpoints。  
**缺失（相对「可弯实现」的视觉确认）：** 未见 **系统/数据流架构图**（App ↔ Nest ↔ Worker ↔ Agent ↔ Blob/Hosting；Preview≠Live 指针）。

**待确认 / 补强：**

| 项 | 说明 |
|----|------|
| 架构图 | 建议在 Phase-0 旁加 mermaid（或链到 design SoT 图），Build/Review 共用同一张 |
| 与 design SoT 对齐 | `prd/.../design/{frontend,backend,agent}.md` + `*.aligned.md` — 图是「摘录」还是「impl-spec 独有」需钉 |
| Map 锚点 | Spec 仍写 Map 空表义务；事后 `docs/MAP.md` 已有 FE 行 — Review 时核对 flow-id 是否回写完整 |
| Agent 边界图示 | excludedTools / 收据 / 无 publish 工具 — 用一小节图或表，减轻纯文字 AC-7 漏读 |

**闸：** 架构图确认后再谈「agent design 模板是否强制要求图」——避免每个小 UI change 都灌满图。

---

### 3. `.lx-config` 自定义 md：暂未完成验证

**现有（本仓）：**

| 文件 | 用途（文件头自述） | 验证态 |
|------|-------------------|--------|
| `align.bind.md` | align 拓扑（repos/prd/topics/writeback） | 已在用 |
| `align_before.md` | `lx-align` 开场；缺 = no-op | **自定义内容未充分验证** |
| `spec_before.md` | `lx-spec` 开场；缺 = no-op | 同上 |
| `verify_before.md` | `lx-verify` 外围命令 overlay；示例仍注释 | **未实跑团队命令** |
| `review_before.md` / review 规则钩子 | **未见** | 缺口 |

**待做：**

1. 填一版「真约束」进 `*_before.md`（短；禁止把仓形写进 before、路径只用 `${project_root}`）。
2. 各跑一次 `lx-align` / `lx-spec` / `lx-verify`，确认：**读到 → 行为有差 → 缺文件仍 no-op**。
3. 明确自定义 md **进读集的时机与上限**（避免 before 文件本身吞 token）。

---

### 4. `lx-review`：自定义 review 规则后实跑

**现状：** 多个 change 的 `review.md` 仅为「本会话非独立 Review → 另开 `lx-review`」；`STATUS` 亦标「待独立 `lx-review`」。

**待做：**

1. 在 `.lx-config`（或框架约定路径）增加 **自定义 review 规则**（L2 清单、禁止 Author 自 PASS、必看 write-set / Preview≠Live / agent excludedTools 等）。
2. 选 1～2 个已 `ready-for-review` 的 change（如 `design-skill-studio`、`marketing-nav-header`）**独立会话**执行 `lx-review`。
3. 对照：默认规则 vs 自定义规则 — **发现缺陷数、误报、漏报、耗时、token**。

**对比维度（建议表格落同一笔记或 verification 旁注）：**

| 维度 | 默认 review | 自定义规则 review |
|------|-------------|-------------------|
| 输入 token（规则+读集） | | |
| 输出 token | | |
| 必检项命中 / 漏检 | | |
| 是否误拦可合入项 | | |
| 墙钟时间 | | |

---

### 5. Token 消化对比（横切）

所有改善项最终用 **同一记账法** 对比，避免只凭体感：

| 实验 | A | B | 记什么 |
|------|---|---|--------|
| slices 拆分 | 合表只读 | slices+tasks 双读 | prompt tokens、是否缺 checkpoint |
| impl-spec 图 | 纯文字 Spec | Spec+架构图节 | 图是否减少反复翻 design |
| lx-config before | 空/缺省 | 填短 before | 增量 token vs 行为差 |
| lx-review 规则 | 默认 | 自定义 | 见上表 |

**原则：** 加强 agent design ≠ 无上限灌上下文；自定义 md / 图 / 双文件必须以 **可测的 token 与质量** 收口。

---

## 建议顺序

1. **钉 slices/tasks 约定**（读集规则 + 小 change 省略条件）→ 先做 token 小实验。  
2. **v1 impl-spec 补/确认架构图**（大 change 样板）→ 抽「何时强制附图」进 agent design。  
3. **填并验证 `.lx-config` `*_before.md`**（含考虑 `review_before`）。  
4. **自定义 review 规则 + 独立 `lx-review` 实跑** → 填 token/质量对比表。  

---

## 非目标（本笔记）

- 不改 AGENTS / protocol；不把本文件当 SoT。  
- 不在此重开 v1 Build；不宣称某 change Review PASS。  
- 不扩写 prd；框架 skill 本体若在仓外 `lv-ai-dev`，改动以那边为准，本仓只证 `.lx-config` 与产物习惯。
)
