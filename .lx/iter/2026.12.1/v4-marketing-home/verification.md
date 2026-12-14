# verification · v4-marketing-home

| check | status | citation |
|-------|--------|----------|
| frontend tsc | PASS | `pnpm -C frontend/app exec tsc --noEmit` exit 0 |
| frontend lint | PASS | `pnpm -C frontend/app lint` exit 0 |
| frontend build | PASS | `pnpm -C frontend/app build` exit 0；路由 `○ /` 7.58 kB · `○ /home` 3.5 kB · `○ /about` 171 B · Studio `ƒ /p/[projectId]` 157 kB（营销与 Studio 分包可见） |
| AC-1 TW v4 | PASS | `frontend/app/src/app/globals.css` 含 `@import "tailwindcss"` + `@theme`；build 绿 |
| AC-2 `/home` 创作迁址 | PASS | `frontend/app/src/app/home/page.tsx` 存在；根 `page.tsx` 为 MarketingHomePage |
| AC-3 `/` 营销壳 | PASS | `app/page.tsx` → `MarketingLayout` + `MarketingHome`；build 含 `/` |
| AC-4 Hero handoff | PASS | `features/marketing/hero-prompt.tsx` 调 `persistBriefForHandoff`；`lib/brief-handoff.ts` sessionStorage 读写；营销路径无 `projectCreate`/`generateStart`（rg 空） |
| AC-5 `/about` | PASS | build 路由表含 `○ /about`；features 营销 layout 页脚链 |
| AC-6 分包 | PASS | `/` First Load 127 kB vs Studio 287 kB；marketing 树无 `assistant-ui` import |

残余风险（非证据行）：dev 服因 `.next` 被 prod build 打乱；建议 Review 重启 `pnpm dev:app` 后手测 Hero→`/home`。

总判：PASS

Scope alignment: in-plan（仅 `frontend/app`；无 backend）

Write-point A: Map 可挂 `flow-marketing-home` / `flow-enter-studio` / `flow-marketing-about`（若尚未登记）

Ship thin status: `ready-for-review`（待独立 `lx-review`）
