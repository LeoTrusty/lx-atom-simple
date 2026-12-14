# Agent aligned · v1-publish-live

**status:** `aligned`（相对 `agent.md` draft；**不**替代 draft）  
**align:** `.lx/iter/2026.12.1/v1-publish-live/align/` · confirm 2026-12-14  
**evidence:** `packages/agent`（**out-of-bind**；bind 无 agent role，人已接受本文件作对齐记录）

---

## 决策锁（相对 draft Pass-1）

| ID | 对人结论 | 实现态（AS-IS） |
|----|----------|----------------|
| A1 | **keep**；启动断言 **add** | 单 `createDeepAgent`、关 GP、`excludedTools` 含 `task`；缺 Worker/启动「无 task 否则拒开工」断言 |
| A2 | **add**（宿主） | 短计划气泡属 App/Worker 宿主，不在第二 Deep Agent |
| A3 | **keep** + **澄清**（见下）；工具表 **change** | 无 `execute`；现为 `FilesystemBackend`+`virtualMode`；库默认工具面须钉死 |
| A4 | **keep** | 无 publish 工具；无对发布的 `interruptOn` |
| A5 | **keep**（包内） | 写文件未配逐步 HITL |
| A6 | **change** | `commit.ts` 仅 ≥2 html 计数；须强制收据：blob 写入 + 仅更新 `preview_revision_id`；`invoke` 成功 ≠ ready |
| A7 | **keep** 边界；**change** 接线 | checkpointer 按 `taskId`；产品真相仍 PG+blob；Worker 未接 |
| A8 | **keep** | 无 memory/skills/store / RAG |
| A9 | **add**（宿主） | 三要素/违禁规则优先 + 灰区 fail-closed，落在 API/Worker，非第二散文法官 |

**add：** backend Worker 调用 `createImplementer` / `commitPreviewRevision` 全链路。

---

## Design 澄清（confirm 接受；draft 正文不动，以本文件为准）

1. **A3 后端选型：** 允许 **`FilesystemBackend` + `virtualMode: true` + 每 task `rootDir`**，与 **StateBackend** 二选一；二者均须禁止指向机器根/未虚拟化磁盘。当前实现选型记为前者，不强迫立刻改 StateBackend。  
2. **§3 工具表：** 实现须 **显式** allowlist 或 `excludedTools`，至少排除 `execute`、`task`、**`delete`**（draft §3 未列 delete；库默认 filesystem 可能仍暴露）。未知工具名由宿主结构化拒绝。

---

## 非目标

- 不覆盖 `agent.md` draft  
- 本期不挂 `task` / `execute` / publish 工具；不加知识库  
- bind 增 `agent: packages/agent` 留后续（本次未改 roles）
