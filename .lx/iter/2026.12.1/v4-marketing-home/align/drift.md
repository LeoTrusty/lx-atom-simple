# Align drift · reconcile · v4-marketing-home

| 字段 | 值 |
|------|-----|
| iteration | `2026.12.1` |
| change-id | `v4-marketing-home` |
| mode | `reconcile` |
| claim sources | `prd/slices/2026/v4-marketing-home/design/frontend.md`（**draft 只读**）· `prd/slices/2026/v4-marketing-home/README.md`（产品主张） |
| evidence_roles (bind) | `frontend` → `frontend/` |
| as-of | 2026-12-14 |
| STATUS 对照 | v1 骨架在；**无**营销路由 / `/home` / TW v4 / Blocks 面 |

**总判：** 产品与前端 design **方向一致**（门面 + Hero 带 brief 进创作、无新 API、Blocks+TW v4）。AS-IS 仍是 v1「`/`=创作」；v4 决策多为 **add/change**。README 仍写「跳 `/` 创作页」，frontend.md 已拆 **`/` 营销 · `/home` 创作**——属产品措辞滞后，建议 confirm 后 **keep FE D1**，README 措辞在后续产品 patch（本 align **不**改 README）。

本步**不**改 design 草稿、**不**写 `.aligned.md`（待 confirm + arm）。

---

## Bind / 写回提醒

- writeback allowlist 已含：`${prd_root}/slices/2026/v4-marketing-home/design/*.aligned.md`（及 alignment/**、v1 aligned）。
- Apply 时写**同级** `frontend.aligned.md`；**禁止**覆盖 `design/frontend.md`。
- `topics` 仍注释；本次按用户点名的两份 md 扫主张。
- evidence 仅 `frontend/`；无 backend 主张本切片。

---

## A. Product README × FE design（主张间）

| claim (README) | claim (frontend.md) | op |
|----------------|---------------------|-----|
| A2 / C2：提交后跳现有创作页「`/`」 | D1：`/`=营销，创作迁 `/home` | **change**（产品措辞）或 **keep** FE 为实现拆解；建议 confirm：**keep D1**，README 另补「实现路径 `/home`」 |
| Hero 保留输入；带 brief；无过渡 | D2 D3 | **keep**（一致） |
| 无新营销接口 | D5 D8；catalog 营销 0 op | **keep** |
| shadcn Blocks + Tailwind v4 | D4 | **keep**（目标） |
| C1–C3 能力 | 屏幕 `/` `/home` `/about` | **keep**（映射） |
| 未登录先到创作页 | D6 | **keep** |

---

## B. Frontend design Pass-1 × `frontend/` AS-IS

| claim | evidence | op |
|-------|----------|-----|
| D1 `/` 营销 · `/home` 创作 · `/about` | 仅有 `app/page.tsx`（创作）、`login/`、`p/[projectId]/`；**无** `home/`、`about/`、营销页 | **add**（路由+迁码） |
| D2 Hero→`setBriefDraft`+`push('/home')`；可选 sessionStorage；禁长 query | `briefDraft`/`setBriefDraft` 在 `stores/studio-ui.ts` + `page.tsx`；**无**营销 Hero、**无** sessionStorage 交接、**无** `/home` push | **add** |
| D3 无过渡页 | 无中间路由（亦无营销） | **keep**（禁令；实现时勿加） |
| D4 Blocks + TW v4；`components/ui` | `tailwindcss@^3.4.1`；`globals.css` `@tailwind` v3 写法；`components/ui` **仅** `button.tsx` | **change**（升 v4）+ **add**（Accordion 等 + Blocks 截面） |
| D5 营销 0 API / BFF skip | 营销页不存在；现 `/` 已打 `me`/`projects`/`projectCreate`/`generateStart` | **keep**（目标：营销勿抄创作页联网） |
| D6 未登录仍进 `/home` 带 brief | 现 `/` 未登录可看；生成走错态 | **keep** 行为意图；**add** 迁到 `/home` 后回归测 |
| D7 极简顶栏；无 mega-menu | `AppShell` 为创作壳；无 MarketingHeader | **add** |
| D8 营销无 server cache 实体 | N/A（无营销） | **keep** |
| D9 单体；营销拆包；无微前端 | 单 `@atoms/app` | **keep** |
| D10 可选营销 kill flag | 源码无 marketing flag | **add**（可选；非 MVP 阻塞） |
| Hero 输入空不跳 | 无营销校验 | **add** |
| `/home` mount 读 sessionStorage 补 brief | 无 | **add** |
| Islands：HeroPrompt / ShowcaseStatic / TrustStrip / ValuePoints / FaqAccordion / BottomCta / AboutStatic | 无 | **add** |
| Catalog：营销无 op；创作沿用 v1 me/projects/create/generate | 创作 facade 部分已有（见 v1 align）；营销正确为无 | **keep**（契约）+ 创作接线 **change** 属 v1 面 |

---

## C. 跨面张力 / 勿静默翻盘

| 项 | 说明 |
|----|------|
| README「跳 `/`」vs D1「`/home`」 | FE 为解决双首页冲突的合法拆解；**勿**为对齐 AS-IS 把 D1 改回「营销也占创作根」 |
| v1 `frontend.aligned.md` D1「`/`=Home 创作」 | v4 将改根路径职责 → **跨切片张力**；实现须同步 v1 书签/文案；本 align 不改 v1 aligned |
| TW v3 AS-IS vs D4 v4 | 产品允许回退 v3 抄结构；升级失败走产品 Pivot，非自动翻 D4 |
| C 面 OpenAPI | 本切片无新边 → **UNVERIFIABLE**/N/A |

---

## 建议 keep 的决策锁（人确认后进 `.aligned.md`）

- **keep（目标锁）：** D1–D9（D1/D2/D4/D5/D7 为实现主轴）  
- **add（实现缺口）：** `/` 营销页、`/home` 迁码、`/about`、Hero 交接、Blocks 组件、TW v4、空提交校验、sessionStorage 备份  
- **add（可选）：** D10 kill flag  
- **change（产品文档，非本 Apply paths）：** README/handoff 将「创作页 `/`」改为「实现路径 `/home`」——须人另改产品稿或列入 confirm `non_goals` 外的 follow-up

## 建议写入 `.aligned.md` 的澄清（须 confirm）

1. **D1 为人接受的根路径拆分**；产品「跳现有创作页」= 行为迁到 `/home`，不是继续占 `/`。  
2. brief 携带默认：**zustand + 可选 sessionStorage**；禁止默认 query。  
3. 营销首屏 **禁止** 调用 `projectCreate` / `generateStart`。

## 非目标（本 align）

- 不进入 Spec/Build；不改应用代码；不 finalize `changelog/DIFF.md`；不重跑 `cn-*-design`；不覆盖 draft。
