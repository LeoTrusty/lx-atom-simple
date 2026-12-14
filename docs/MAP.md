# Map

登记已有 beachhead / 触达行。无行为证据不编造行。目录≠升格。

| 旅程 | 表面 | 锚点 | read when | 备注 |
|------|------|------|-----------|------|
| FE UI 协议 | `docs/protocol/frontend` | [ui.md](./protocol/frontend/ui.md) · [components.md](./protocol/frontend/components.md) | 改主题/壳/通用组件、或新增 `components/ui` | 栈锁 shadcn + TW v4；列表与实现同改 |
| `flow-studio-chat` | route `/p/[projectId]` · feature `studio-chat` | [studio-chat.tsx](../frontend/app/src/features/studio-chat/studio-chat.tsx) | 改 Studio 对话气泡/SSE/assistant-ui 接线 | ExternalStore + Avatar + Markdown sanitize；消息权威仍 API |
| `flow-studio-preview` | 同路由 · `studio-preview` | [studio-preview.tsx](../frontend/app/src/features/studio-preview/studio-preview.tsx) · [page.tsx](../frontend/app/src/app/p/[projectId]/page.tsx) | 改预览分栏/网页·源码 Tab/viewport | AppShell `fluid` + Resizable；Code 只读拉 preview HTML |
| `flow-studio-design-skill` | 同路由 · `design-skill` | [design-skill-picker.tsx](../frontend/app/src/features/design-skill/design-skill-picker.tsx) · [page.tsx](../frontend/app/src/app/p/[projectId]/page.tsx) | 改视觉策略选盘/默认 clean/换风格 PATCH | Project.`designSkillId`；agent 注入 `skills/design` |
| `flow-studio-session-switch` | 同路由 · `studio-session` | [session-switcher.tsx](../frontend/app/src/features/studio-session/session-switcher.tsx) | 改历史会话列表切换 | `projectsList` → `/p/:id` |
| `flow-marketing-home` | route `/` · marketing Hero | [hero-prompt.tsx](../frontend/app/src/features/marketing/hero-prompt.tsx) · [marketing-header.tsx](../frontend/app/src/features/marketing/marketing-header.tsx) | 改首页 brief+skill→直达 Studio；改官网顶栏 | create+generate；顶栏 CTA/轻动效 |
