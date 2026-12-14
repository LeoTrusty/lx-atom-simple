# meta · marketing-nav-header

| 字段 | 值 |
|------|-----|
| iteration | `2026.12.1` |
| change_id | `marketing-nav-header` |
| type | `iterate` |
| product inputs | 官网顶栏：排序改为「关于 → 全部案例 → 工作台 → 开始创作 → 登录」；抬高「开始创作」主 CTA；轻量滚动/hover 动效（极简，无 mega-menu） |
| autonomy | stop-after **verify**；auto_ship: forbidden |
| blast_radius | `frontend/app` `features/marketing`（MarketingLayout / header） |

## OOS

1. 去掉「全部案例」外链或换自有案例页  
2. 移动端汉堡菜单产品化  
3. mega-menu / 复杂顶栏动效  
4. 升格 protocol standing  

## Autonomy

- stop-after: verify  
- retry cap: 2  
- auto_ship: forbidden  
