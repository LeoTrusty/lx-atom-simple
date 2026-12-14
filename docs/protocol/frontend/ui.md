# Frontend UI 规范

**面：** `frontend/app`（产品壳）  
**状态：** protocol · 与实现同步；切片 draft 不得静默覆盖本文件  
**非本文件：** 页跳转/展示口径 → `prd/alignment/`；切片一次性设计 → `prd/slices/**/design/`

---

## 1. 栈锁

| 项 | 约定 |
|----|------|
| 框架 | Next.js App Router + React |
| 样式 | **Tailwind CSS v4**（`@import "tailwindcss"` + `@theme`） |
| 组件族 | **shadcn 风格**：`components/ui` + Radix Slot / CVA / `cn`；区块参考 [shadcn Blocks](https://ui.shadcn.com/blocks)，落盘到 feature，不整仓 fork 模板 |
| 动效 | Motion（需要时）；不为动效另起视觉框架 |
| 图标 | Lucide |
| 字体 | Display：`Source_Serif_4` → `--font-display`；正文：`DM_Sans` → `--font-sans` |

**禁止：** 另起与 shadcn 无关的组件/主题体系；营销与 App 双 Tailwind 主题默认路径。

---

## 2. 主题 token

真源：`frontend/app/src/app/globals.css` + root layout 字体变量。

| Token / 变量 | 值（当前） | 用途 |
|--------------|------------|------|
| `--color-background` / `--background` | `#f6f3ee` | 页底 |
| `--color-foreground` / `--foreground` | `#1c1917` | 主文 |
| `--font-family-sans` | `var(--font-sans)` | body / UI |
| `--font-family-display` | `var(--font-display)` | `h1`/`h2`/`.font-display` |

配套色（多用 Tailwind `stone-*`，焦点环可用 `teal-800/30`）：

- 边框 / 分割：`stone-200`～`stone-300`
- 次要文案：`stone-500`～`stone-600`
- 主按钮：`stone-900` 底 / `stone-50` 字

改主题先改 CSS 变量与 `@theme`，再改零散 utility；不要在 feature 里硬编码第二套品牌色。

---

## 3. 布局壳

| 壳 | 路径 | 用于 |
|----|------|------|
| `MarketingLayout` | `features/marketing/marketing-layout.tsx` | `/`、`/about`：极简顶栏（Logo · 关于 · 工作台 · 登录）+ 页脚 |
| `AppShell` | `components/app-shell.tsx` | `/p` 中转等：顶栏 Logo · 工作台 + 内容 `max-w-6xl`；Studio 用 `fluid` |

规则：

- 营销壳与创作壳**分离**；创作页不包 `MarketingLayout`。
- 顶栏不装未交付入口（模板/发现/mega-menu）。
- 营销首屏 / Hero **禁止**把 Studio、assistant-ui 打进首包。

---

## 4. 组合与目录

| 层 | 放哪 | 规则 |
|----|------|------|
| Primitives | `src/components/ui/*` | 无业务文案；变体用 CVA；可 `asChild` |
| 壳 | `src/components/*` 或 feature layout | 跨路由复用布局 |
| Feature islands | `src/features/<域>/*` | Blocks 截面、业务交互；不回写进 `ui/` 冒充通用 |
| 路由页 | `src/app/**/page.tsx` | 薄：组 layout + feature |

新增可见控件：优先复用 / 扩展 `components/ui`；缺件再按 shadcn 同目录补齐（见 [components.md](./components.md)）。

---

## 5. 交互与可访问性（基线）

- 可点控件：键盘可达；`Button` 保留 `focus-visible` ring。
- 禁用：`disabled` + 降透明度，且不可点。
- 表单空提交：就地提示，不静默跳转（营销 Hero 等）。
- 图片：有意义图写 `alt`；纯装饰可空 `alt` 并 `aria-hidden` 遮罩。
- 动效：服务层级与在场感；不挡提交/导航主路径。

---

## 6. 与产品面边界

| 写在本协议 | 不写在本协议 |
|------------|--------------|
| 栈、token、壳、组件分层、通用件清单 | 业务跳转表、SEO 文案、埋点字典 |
| 「用哪类 primitive / 是否允许新视觉框架」 | 单切片区块文案与 IA 草稿 |

产品 alignment 改跳转/展示口径时，**不**要求改本文件，除非触及壳路由归属或组件族锁定。
