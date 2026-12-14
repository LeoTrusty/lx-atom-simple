# Channel report — workbench-chat-preview

## local
OK

- `local-articles.md`：命中 `/Volumes/WD_BLACK/优秀agent源码/deepseek-harness`（agent / 优先本地）。
- 深读子图（按发散轴，非整仓）：`docs/web-ui/{conversation,rightbar}.md`、`packages/client/ui-sidebar-browser/README.zh.md`、`packages/client/ui-sidebar-documentpreview/README.zh.md`。
- 本仓对照：`frontend/app` 的 `studio-chat`、`AppShell`、`package.json`、`docs/notes/v1-publish-live-技术栈与目录.md`、`docs/protocol/frontend/ui.md`。
- `local-repos.md`：无列表项（空壳，未当证据）。

## network
fetch_method: mixed
OK

- mode：`webbridge_then_direct`（resolve 默认）。
- webbridge session：`explore-workbench-chat-preview`；daemon `127.0.0.1:10086` 可用。
  - navigate `https://github.com/sindresorhus/awesome` → snapshot（ARIA）OK。
  - navigate raw readme → `read_page` deadline → 记失败，改直连兜底。
- direct：
  - awesome README 子图：Front-End Development → React / Next.js / Tailwind（未整树当已读）。
  - `https://www.assistant-ui.com/docs/getting-started`
  - `https://www.assistant-ui.com/docs/api-reference/primitives/thread`
  - `https://www.assistant-ui.com/docs/runtimes/ai-sdk`
  - `https://www.assistant-ui.com/elements/markdown-text`（检索摘要）
  - `https://ui.shadcn.com/docs/components/resizable`
  - 检索：`react-resizable-panels` 持久分栏、shadcn AI split-panel（Preview / Code / Console）块。
