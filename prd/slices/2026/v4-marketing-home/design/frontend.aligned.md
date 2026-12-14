# Frontend aligned · v4-marketing-home

**status:** `aligned`（相对 `frontend.md` draft；**不**替代 draft）  
**align:** `.lx/iter/2026.12.1/v4-marketing-home/align/` · confirm 2026-12-14  
**evidence:** `frontend/`（bind role）  
**product SoT:** 切片 `README.md`（措辞「创作页 `/`」以实现路径 **`/home`** 为准，见下 D1）

---

## 决策锁（相对 draft Pass-1）

| ID | 对人结论 | 实现态（AS-IS） |
|----|----------|----------------|
| D1 | **keep** | `/` 仍是创作 `page.tsx`；**须**改为 `/`=营销、创作迁 **`/home`**、加 `/about`；产品「跳现有创作页」= `/home` 行为，不是继续占 `/` |
| D2 | **keep** 目标；**add** 实现 | 有 `briefDraft`/`setBriefDraft`；**须** Hero 提交写入 + `push('/home')`；可选 `sessionStorage`；**禁止**默认长 brief query |
| D3 | **keep** | 无过渡页；实现时勿新增 |
| D4 | **keep** 目标；**change**/**add** 实现 | TW **v3**；`components/ui` 仅 Button；**须**升 TW v4 + Blocks 截面 + 补 Accordion 等 |
| D5 | **keep** | 营销 0 新 API / BFF skip；营销页**禁止** `projectCreate` / `generateStart` |
| D6 | **keep** 目标；**add** 迁码后回归 | 未登录可进 `/home` 带 brief；登录/生成错态沿用现创作页 |
| D7 | **keep** 目标；**add** 实现 | 须 MarketingHeader/Footer；无 mega-menu / 模板 / 发现 |
| D8 | **keep** | 营销无 server cache 实体 |
| D9 | **keep** | 单 `@atoms/app`；营销路由拆包；无微前端 |
| D10 | **add**（可选，非 MVP 阻塞） | 营销 kill flag 未落 |

---

## 澄清（confirm 采纳）

1. **根路径拆分成立：** `/` 营销 · `/home` 创作（迁现码）· `/about` 薄关于；`/login`、`/p/:id` 不变。  
2. **brief 携带：** zustand + 可选 sessionStorage；禁止默认 query。  
3. **营销首屏无生成 IO：** 不得调用 `projectCreate` / `generateStart`。

---

## Catalog / islands（接受的缺口）

**营销：** 无业务 op（keep）。

**add 路由/页：** Marketing `/`、Create `/home`（迁 `app/page.tsx`）、About `/about`。

**add 交接：** Hero 非空提交 → `setBriefDraft` + navigate；空提交就地提示；`/home` mount 可读 sessionStorage 补 brief。

**add UI：** HeroPrompt、ShowcaseStatic、TrustStrip、ValuePoints、FaqAccordion、BottomCta、AboutStatic、MarketingLayout；shadcn 组件补齐。

**change：** Tailwind 3 → 4（失败则按产品 Pivot 回退 v3 抄结构，不静默翻 D4 目标）。

**创作接线：** 仍属 v1 面（me/projects/generate 等）；本切片只保证迁到 `/home` 后行为不回退。

---

## 跨切片

- v1 `frontend.aligned.md` 仍记 `/`=创作 Home；实现 v4 时根路径职责变化，**不**在本文件改写 v1 aligned；Spec/实现须显式处理书签与文案。

## 非目标

- 不覆盖 `frontend.md` / `README.md` draft  
- 本文件不升格协议面；不改应用代码  
- 产品 README/handoff「`/` 创作」措辞 → **follow-up** 产品小补丁（confirm 已列）  
- C 面 OpenAPI：本切片无新边 → N/A  
