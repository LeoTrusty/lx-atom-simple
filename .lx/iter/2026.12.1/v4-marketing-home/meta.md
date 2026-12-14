# meta · v4-marketing-home

| 字段 | 值 |
|------|-----|
| iteration | `2026.12.1` |
| change_id | `v4-marketing-home` |
| type | `iterate`（同仓加品牌门面；创作页迁路由） |
| secondary | align 已完成（`design/frontend.aligned.md`）；本列只 Spec |
| product inputs | `${prd_root}/slices/2026/v4-marketing-home/README.md` · `handoff.md` · `rules/features.md` · `design/frontend.md` + `frontend.aligned.md` |
| autonomy | stop-after **Spec**（已续 Build）；下一入口 `lx-verify`；auto_ship: forbidden |
| blast_radius | primarily `frontend/app`（TW 升级可能触 layout/globals；**不**改 backend/agent） |

## OOS（本 change 具名）

1. 新营销 BFF / Discover / 模板列表 API、CMS、新闻动态源  
2. 整页模板 fork、Tailwind Plus / Framer / Webflow / GWD  
3. 营销→创作过渡页/过渡动效；营销页内 `projectCreate`/`generateStart`  
4. 八 Agent 墙、mega-menu、计费真源、Enterprise 询价  
5. 重做 Studio / SSE / 发布人闸（仍属 v1 change）  
6. 升格 `docs/protocol/`；覆盖 design/README draft  
7. 多语言产品化；独立营销微前端仓  

## Autonomy（摘要）

- stop-after: **Spec**（默认）；用户显式 `/lx-build` 才续  
- retry cap: 2（Build 阶段）  
- irreversible: 无公网 publish；路由根路径职责变更属**可逆部署**但仍须回归 `/home`  
- evidence class: local  
- auto_ship: forbidden  

