# meta · studio-composer-layout

| 字段 | 值 |
|------|-----|
| iteration | `2026.12.1` |
| change_id | `studio-composer-layout` |
| type | `iterate` |
| product inputs | Studio 视觉选盘移入聊天输入框左下；输入框加高；左侧会话历史可收缩 |
| autonomy | stop-after **verify**；auto_ship: forbidden |
| blast_radius | `frontend/app`（studio page / chat / session-switcher / store） |

## OOS

1. 改 backend / agent skill 注入逻辑  
2. 移动端会话栏复杂抽屉产品化（可有简单折叠）  
3. 升格 protocol standing  

## Autonomy

- stop-after: verify  
- retry cap: 2  
- auto_ship: forbidden  
