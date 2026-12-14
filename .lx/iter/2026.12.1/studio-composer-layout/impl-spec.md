# impl-spec · studio-composer-layout

| 字段 | 值 |
|------|-----|
| iteration | `2026.12.1` |
| change_id | `studio-composer-layout` |
| handoff gate | ready-impl |

## R0

| Role | 状态 |
|------|------|
| Map | `flow-studio-chat` / `flow-studio-design-skill` / `flow-studio-session-switch` |
| Status | design-skill-studio 已 built；本 change 只调 Studio 布局 |

## Autonomy

stop-after **verify** · auto_ship: forbidden · FE only

## Capability map

| module-id | responsibility |
|-----------|----------------|
| `composer-skill` | 视觉 chip+picker 移入 Chat 输入区左下；页头去掉 skillBar；换风格提示/重生仍可用 |
| `composer-taller` | 输入区更高（约 min-h-28 / rows↑） |
| `session-collapse` | 左侧历史可收缩为窄轨；状态可存 client store |

## AC

### AC-1 视觉在输入框
Success：Studio Chat 底部 composer 左下有 compact skill chip；打开选盘；PATCH 行为不变；页头无独立视觉条（重生提示可挂 composer 旁）。
Verify：代码路径 + app build

### AC-2 输入加高
Success：textarea 明显高于原 `min-h-16`/rows=2。
Verify：class/rows 检查

### AC-3 会话可收缩
Success：桌面左侧历史可折叠/展开；折叠后仍可点开；不丢当前会话切换能力。
Verify：组件 props + build

## Never
同 run 独立验；改 API 字段语义
