# Align confirm（人工填写）

人已确认：按 `align/drift.md` 建议接受（2026-12-14）。

## paths

alignment_paths:
- prd/slices/2026/v1-publish-live/design/frontend.aligned.md
- prd/slices/2026/v1-publish-live/design/backend.aligned.md
- prd/slices/2026/v1-publish-live/design/agent.aligned.md

## ops

accepted:
- keep: FE D1 D2 D5 D6 D8 D9 D11（D5/D6/D8 作目标锁；实现缺口另记）；BE B1–B10 方向；Agent A1 A4 A5 A8
- change（记入 .aligned，不改 draft 正文）: FE D3 D4 D7 会话门；BE studio join / SKIP LOCKED / SSE 鉴权 / B5 行为 / B7 / B8 全面接线 / B10；Agent A3 钉工具表、A6 强制收据、A7 Worker 接线
- add: FE D10 D12；catalog 未接线 ops；islands publish/gate；BE generate/iterate/stop/publish/me/messages 等；idempotency_keys；tasks 单槽 partial unique；Worker→agent；Agent A1 启动断言、A2 宿主短计划、A9 类型化判断
- change（写入 .aligned 的 design 澄清）:
  1. A3 允许 FilesystemBackend+virtualMode（与 StateBackend 二选一）
  2. §3 显式 excludedTools 含 delete
- bind 后续（非本次 paths 写回）: 可选加 role agent → packages/agent

## affects

- 工程: frontend / backend / packages/agent
- 下一入口: lx-spec（本 change），不自动进 Build

## non_goals

- 不覆盖 design/*.md draft
- 不改应用代码、不 finalize changelog
- 不写 protocols/OpenAPI（change_c）
- 不重跑 cn-*-design Compose
- 本次不改 align.bind.md roles（agent role 留后续）
