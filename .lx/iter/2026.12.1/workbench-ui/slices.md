# slices · workbench-ui

| id | intent | depends-on | write-set | verify | surfaces | risk? |
|----|--------|------------|-----------|--------|----------|-------|
| T1 | Studio 流体壳 + Resizable 分栏 | — | `app-shell.tsx` · `components/ui/resizable.tsx` · `p/[projectId]/page.tsx` · `package.json` | `pnpm -C frontend/app lint` 或 tsc | `flow-studio-preview` | med（布局回归） |
| T2 | Preview\|Code Tab + 源码只读 | T1 | `features/studio-preview/*` · page 收口 | 手工/build | `flow-studio-preview` | low |
| T3 | assistant-ui ExternalStore + 头像 + Markdown | T1 | `features/studio-chat/*` · `components/ui/avatar.tsx` | build + 手工 Markdown | `flow-studio-chat` | med（runtime 接线） |

**Checkpoint：** T1 后布局可用；T2+T3 后 AC1–AC6 可验。  
**Parallel：** T2/T3 写集几乎不交，可并行；page 收口串行。  
**Stop：** ExternalStore 无法挂 SSE → 降级 Markdown+头像自拼但仍标 DONE_WITH_CONCERNS。  
**Isolate branch：** `build/workbench-ui`  
**Commit：** 用户未要求 → 本 run **不** git commit。  
