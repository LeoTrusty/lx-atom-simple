# verification · workbench-ui

（incremental refresh · 2026-12-14 lx-verify 三 change 批跑）

| check | status | citation |
|-------|--------|----------|
| tsc | PASS | `pnpm -C frontend/app exec tsc --noEmit` exit 0 |
| eslint | PASS | `pnpm -C frontend/app lint` exit 0（No ESLint warnings or errors） |
| next build | PASS | `pnpm -C frontend/app build` exit 0；`ƒ /p/[projectId]` 157 kB / First Load 287 kB |
| AC1 Studio fluid shell | PASS | `AppShell width="fluid"` 于 `frontend/app/src/app/p/[projectId]/page.tsx`；`/home` 默认 constrained |
| AC2 Resizable | PASS | `react-resizable-panels@2.1.9` + `components/ui/resizable.tsx`；lg+ PanelGroup |
| AC3 AI chat UI | PASS | `studio-chat.tsx`：Avatar + ReactMarkdown+rehype-sanitize；ExternalStoreRuntime |
| AC4 iterate/SSE 保留 | PASS | 同文件 `api.iterateStart` / `useTaskStream` / `api.taskStop` |
| AC5 Preview\|Code | PASS | `studio-preview.tsx` 网页/源码 Tab；Code `fetch(previewSrc)` |
| AC6 无禁列框架 | PASS | package.json：有 `@assistant-ui/*` + resizable v2；无 CopilotKit/TipTap |

残余风险（非证据行）：dev 服在 prod build 后 `.next` ENOENT；人工点 Studio 前需重启 `pnpm dev:app`。

总判：PASS

Scope alignment: in-plan

Write-point A: Map 已有 `flow-studio-chat` / `flow-studio-preview`

Ship thin status: `ready-for-review`（待独立 `lx-review`；非 ready-for-PR）
