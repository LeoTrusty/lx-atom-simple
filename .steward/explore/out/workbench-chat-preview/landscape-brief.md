# Landscape brief — workbench-chat-preview

## 摘要

- **聊天不像 AI 聊**：不是缺框架。`@atoms/app` 已装 `@assistant-ui/react` + `react-ai-sdk` + `react-markdown`，笔记/协议已锁「气泡层用 assistant-ui」；现状是 `StudioChat` 仍手写纯文本气泡，`stub-adapter` 未接到页面。
- **不必另引聊天框架族**（CopilotKit / IM / 富文本编辑器）。头像、Markdown、流式线程是 assistant-ui 组合问题；协议禁止另起与 shadcn 无关的视觉体系。
- **预览偏小**：主因是 `AppShell` 的 `max-w-6xl` + Studio `lg:grid-cols-2` 均分，iframe 再套 `min-h-[28rem]`；先全宽工作台壳 / 可拖分栏，再谈 viewport。
- **Code ↔ 网页切换**：本地 deepseek-harness 的可迁移切点是「右栏两套 tab」——Browser（HTTP iframe）vs Document Preview（源码/MD/HTML 渲染器）；对本仓应**借模式、不搬 cordis 整包**，落到轻量 Preview|Code Tab +（可选）Resizable。
- **Code 侧缺口**：本仓目前只有 `previewUrl` iframe，无 revision 文件列表/读源码 API；做 Code 预览要补 blob 列举或等价只读端点。

## 发散轴

1. **气泡层归属**：接线已锁套件 vs 自拼 shadcn vs 再引第三套。信号：`package.json` 依赖、notes「已定 assistant-ui」、页面是否仍纯 `div` 气泡。
2. **消息呈现深度**：纯文本 / Markdown+sanitize / 头像+流式+虚拟列表。信号：assistant-ui Thread/MarkdownText 文档；现实现无 Avatar、无 markdown 渲染。
3. **预览占位与分栏**：固定 50/50、可拖 Resizable、预览优先全宽。信号：`AppShell` max-width、shadcn Resizable / AI split-panel。
4. **Code↔Web 切换粒度**：轻量双 Tab vs deepseek dockkit 多工具右栏。信号：harness Browser vs DocumentPreview 分包边界。
5. **反例轴（明确不要）**：整仓移植 deepseek UI 插件体系；引入 CopilotKit/富文本编辑器当聊天面；营销首包打进 Studio/assistant-ui。

## 候选

见 `candidate-map.md`（12 行）。取舍说明：

| 问题 | 景观结论（非 Adopt） |
|------|----------------------|
| 聊天要不要新框架？ | **框架面已具备**；优先把 assistant-ui Thread/Composer/Markdown（+可选 Avatar）接到 `studio-chat`，并接现有 SSE/消息权威源。自拼气泡是备选，不是默认。 |
| 头像/富文本？ | 头像是 UI 组合；「富文本」在本栈指 **助手 Markdown 渲染**（已有 `react-markdown` + sanitize），**不是** TipTap 编辑器（notes 禁止）。 |
| 预览变大？ | 布局轴：Studio 专用全宽壳或破 `max-w-6xl` + `react-resizable-panels`（shadcn Resizable 同族）让用户加宽预览。 |
| Code/网页切换？ | 对标 harness：**Web = iframe（已有）**；**Code = 只读源码面板**（学 Document Preview 的「渲染器切换」思想）。行业轻量对照：shadcn AI split-panel 的 Preview/Code/Console Tabs。勿默认上 Monaco；静态多页 HTML 先列表+高亮即可。 |

横切：

- **许可/包**：assistant-ui 与 shadcn Resizable 与现栈同向；deepseek-harness 作参考源，整包依赖 Host/Remote 读文件，不适合当 npm 依赖直接装进本仓。
- **后端面**：Code 预览依赖 revision blob 可读；Hosting 已能按 path 取预览 HTML，文件树/多文件仍缺产品 API。
- **中国创业者约束**：无额外海外 SaaS；分栏与套件均为前端开源件。

## 通道

- local：OK（deepseek-harness + 本仓实现/协议/笔记）。
- network：`fetch_method: mixed`，OK（webbridge 读 awesome 页；直连读 assistant-ui / shadcn Resizable / awesome README 子图）。

本文件停在 LandscapeBrief。无 Adopt。
