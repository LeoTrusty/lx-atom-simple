# Frontend 通用组件列表

**目录真源：** `frontend/app/src/components/`  
**配套规范：** [ui.md](./ui.md)  
**维护：** 增删 `components/ui` 或跨面壳时同步本表。业务 / feature 组件不进本文件。

---

## 1. Primitives · `components/ui`

| 组件 | 文件 | API 要点 | 状态 |
|------|------|----------|------|
| `Button` | `ui/button.tsx` | `variant`: `default` \| `outline` \| `ghost`；`size`: `default` \| `sm` \| `lg`；`asChild`（Radix Slot） | 已落地 |
| `Textarea` | `ui/textarea.tsx` | 标准 textarea props；聚焦 ring | 已落地 |
| `Accordion` / `AccordionItem` | `ui/accordion.tsx` | 原生 `details`/`summary`；`title`、`defaultOpen` | 已落地 |
| `Avatar` / `AvatarImage` / `AvatarFallback` | `ui/avatar.tsx` | Radix Avatar；聊天头像等 | 已落地 |
| `ResizablePanelGroup` / `ResizablePanel` / `ResizableHandle` | `ui/resizable.tsx` | `react-resizable-panels` v2（PanelGroup/Panel/PanelResizeHandle）；与 React 19.0 兼容 | 已落地 |
| `Dialog` / `DialogContent` / `DialogHeader` / `DialogTitle` / … | `ui/dialog.tsx` | Radix Dialog；选盘/确认等模态 | 已落地 |

### 允许按需补齐（同族、同目录）

缺交互再加，命名与 shadcn 对齐，不另起 API 风格：

| 候选 | 典型用途 |
|------|----------|
| `Input` | 单行输入 |
| `AlertDialog` | 破坏性确认 |
| `Label` | 表单标签 |
| `Separator` | 分区线 |
| `Badge` | 状态短标 |

未列入上表的控件：先论证「跨 ≥2 feature 复用」，再进 `ui/`。

---

## 2. 壳 · `components`

| 组件 | 文件 | 职责 | 状态 |
|------|------|------|------|
| `AppShell` | `components/app-shell.tsx` | 创作面顶栏 + 内容槽 | 已落地 |

营销面布局留在 feature，不登记本表。

---

## 3. 工具

| 符号 | 文件 | 用途 |
|------|------|------|
| `cn` | `lib/utils.ts` | `clsx` + `tailwind-merge`；所有 `ui` className 合并 |

---

## 4. 变更约定

1. **新增通用件：** 落 `components/ui/<name>.tsx` → 更新本表「已落地」行。  
2. **改变体 / 破坏 API：** 先改实现与本表；调用方同 PR 修完。  
3. **业务 / 一次性块：** 留 `features/`；不要复制平行 primitive。
