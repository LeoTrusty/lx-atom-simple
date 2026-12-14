# verification · v1-publish-live

| check | status | citation |
|-------|--------|----------|
| shared+agent build | PASS | `pnpm --filter @atoms/shared build && pnpm --filter @atoms/agent build` exit 0 |
| backend build | PASS | `pnpm --filter @atoms/backend build`（nest build）exit 0 |
| frontend tsc | PASS | `pnpm -C frontend/app exec tsc --noEmit` exit 0 |
| frontend lint | PASS | `pnpm -C frontend/app lint` exit 0（No ESLint warnings or errors） |
| frontend build | PASS | `pnpm -C frontend/app build` exit 0；含 `ƒ /p/[projectId]` |
| backend unit | PASS | `pnpm --filter @atoms/backend test` → 3 suites / 7 tests passed |
| backend e2e | PASS | `pnpm --filter @atoms/backend test:e2e` → 1 suite / 3 tests passed（含 magic-link→generate→preview→publish→hosting 旅程） |
| AC-7 excludedTools | PASS | `node -e require('@atoms/agent dist')` → `IMPLEMENTER_EXCLUDED_TOOLS` = execute,task,delete |
| AC-8 表单诚实 | PASS | `frontend/preview/index.html` 含「本期不保存」文案；`packages/agent/src/policy/system.ts` 政策句 |

残余风险（非证据行）：dev `.next` 与 prod build 并发后 manifest ENOENT，浏览器手测需重启 `pnpm dev:app`；机检以 e2e+build 为准。

总判：PASS

Scope alignment: in-plan（FE/BE/agent/shared；无 OOS 偷跑）

Write-point A: Map 若尚无 v1 studio/auth beachhead 行，Review 前可补（本 verify 不整仓重写 Map）

Ship thin status: `ready-for-review`（待独立 `lx-review`；非 ready-for-PR）
