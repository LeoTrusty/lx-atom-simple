# meta · design-skill-studio

| 字段 | 值 |
|------|-----|
| iteration | `2026.12.1` |
| change_id | `design-skill-studio` |
| type | `iterate` |
| product inputs | 会话认可方案：Project 级 `designSkillId`；默认 `clean`；换风格=只改设置+可选快捷重生；首页可选 skill；删 `/home` 直达 `/p/:id`；详情可切历史会话 |
| autonomy | stop-after **verify**（本 continuum）；下一入口独立 `lx-review`；auto_ship: forbidden |
| blast_radius | `packages/agent`（skills+注入）· `backend`（prisma/API）· `frontend/app`（营销提交、Studio 选盘与会话栏） |

## OOS（本 change 具名）

1. 单条消息级 skill 覆盖；换风格自动强制重跑 task  
2. 自建 TypeUI 预览托管 / 镜像全部 preview PNG 到本仓 CDN（首版外链 raw + typeui.sh）  
3. 营销 CMS、模板市场、Discover  
4. 升格 standing/protocol 全文重写（仅必要时补 MAP 行与 components 表 Dialog）  
5. Auth/计费/多 workspace 切换重做  

## Autonomy（摘要）

- stop-after: **verify**（lx-iterate 默认）  
- retry cap: 2  
- irreversible: DB 加可空列（可逆迁移）；删 `/home` 路由属可逆部署但须改导航链  
- evidence class: local（build + 定向测试）  
- auto_ship: forbidden  
