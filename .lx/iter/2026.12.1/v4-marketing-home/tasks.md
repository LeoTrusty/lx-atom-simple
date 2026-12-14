# tasks · v4-marketing-home（`cn-ai-dev-task-slice`）

| id | intent | depends-on | write-set | verify | surfaces | risk? |
|----|--------|------------|-----------|--------|----------|-------|
| T1 | TW v4 + 最小 ui 原语 | — | `frontend/app` package/postcss/globals/tailwind；`components/ui/*` | `pnpm --filter @atoms/app build` | foundation | Y |
| T2 | 创作页迁 `/home` + brief 交接读 | T1 | `app/home/page.tsx`；删/替根 `page.tsx`；`lib/brief-handoff.ts`；`app-shell` 链 | 打开 `/home` 有 brief UI | `flow-enter-studio` | Y |
| T3 | `/` 营销 + Hero 提交 | T2 | `features/marketing/*`；`app/page.tsx` | `/` 无 generate；提交进 `/home` 同文 | `flow-marketing-home` · `flow-enter-studio` | Y |
| T4 | `/about` + 页脚 | T3 | `app/about/page.tsx`；footer | 页脚可达 | `flow-marketing-about` | N |

**Checkpoints：** T1 build 绿；T2+T3 手工/脚本验 handoff；T4 后整包 build。  
**Parallel：** none（write-set 重叠）。  
**Stop：** TW 升级失败 → 回退 v3 结构（ASSUMPTION A1）；retry cap 2。

**OOS notice：** 不改 backend；不装 mega-menu；不 commit 除非人要求。
