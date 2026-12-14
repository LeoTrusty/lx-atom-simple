# impl-spec · marketing-nav-header

| 字段 | 值 |
|------|-----|
| iteration | `2026.12.1` |
| change_id | `marketing-nav-header` |
| handoff gate | ready-impl |

## R0

| Role | 状态 |
|------|------|
| Map | `flow-marketing-home`；触达 `features/marketing/marketing-layout.tsx` |
| Status | 路由已对齐 `/` 创作 + `/p` 工作台；顶栏仍为平权文字链 |
| Autonomy | FE only；stop-after verify；auto_ship forbidden |

## Capability map

| module-id | responsibility |
|-----------|----------------|
| `nav-order-cta` | 顶栏顺序：关于 → 全部案例 → 工作台 → **开始创作**（主 CTA）→ 登录（次级）；链接目标不变 |
| `header-motion` | sticky 头：滚动后边线/背景略加深；文字链轻 hover 下划线；无 glow/mega-menu |

## AC

### AC-1 排序与 CTA 层级
Success：桌面顶栏顺序为「关于 · 全部案例 · 工作台 · 开始创作 · 登录」；「开始创作」视觉权重大于普通文字链与「登录」描边钮；href 仍为 `/about`、外链案例、`/p`、`/#create`、`/login`。
Verify：读 `marketing-layout`（或抽出的 header）源码 + lint/build

### AC-2 轻量顶栏动效
Success：滚动离开顶后 header 边线或背景对比可见增强；文字链 hover 有下划线或等价轻反馈；无复杂动画噪音。
Verify：源码（scroll state / class）+ build

## Never
同 run 独立验；改路由树；装模板/发现假门
