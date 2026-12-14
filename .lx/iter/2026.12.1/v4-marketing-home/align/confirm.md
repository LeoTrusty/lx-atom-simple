# Align confirm（人工填写）

人已确认：按 `align/drift.md` 建议接受（2026-12-14；委托代理按建议代填）。

## paths

alignment_paths:
- prd/slices/2026/v4-marketing-home/design/frontend.aligned.md

## ops

accepted:
- keep（目标锁）: FE D1–D9；D1 为人接受的根路径拆分（`/` 营销 · `/home` 创作 · `/about`）；产品「跳现有创作页」= 行为在 `/home`，不是继续占 `/`
- keep: D3 无过渡页；D5 营销 0 API / BFF skip；D6 未登录仍可进 `/home` 带 brief；D8 营销无 server cache；D9 单体无微前端
- keep（契约）: brief = zustand + 可选 sessionStorage；禁止默认 query；营销首屏禁止 `projectCreate` / `generateStart`
- add（实现缺口）: `/` 营销页、`/home` 迁入现 `page.tsx`、`/about`、Hero 交接、空提交校验、sessionStorage 备份、shadcn Blocks 截面、补齐 `components/ui`、Tailwind v4 升级
- add（可选）: D10 营销 kill flag（非 MVP 阻塞）
- change（实现态相对 AS-IS）: 根路径职责；TW 3→4；创作页离 `/`
- follow-up（非本次 alignment_paths）: 产品 `README.md` / `handoff.md` 将「创作页 `/`」改为「实现路径 `/home`」——另开产品小补丁，本 Apply 不写

## affects

- 工程: frontend/app（实现缺口记入 .aligned；本步不改码）
- 下一入口: 产品措辞补丁（可选）→ lx-spec / 实现；不自动进 Build

## non_goals

- 不覆盖 design/frontend.md · README.md draft
- 不改应用代码、不 finalize changelog
- 不重跑 cn-frontend-design Compose
- 不改 v1 `frontend.aligned.md`（跨切片根路径张力仅在本 .aligned 注明）
- 不写 protocols/OpenAPI
