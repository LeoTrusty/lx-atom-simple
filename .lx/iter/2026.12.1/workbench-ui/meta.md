# meta · workbench-ui

| 字段 | 值 |
|------|-----|
| iteration | `2026.12.1` |
| change_id | `workbench-ui` |
| type | `iterate`（工作台 Chat/Preview UX；依据 explore LandscapeBrief） |
| secondary | research 已旁路完成（`.steward/explore/out/workbench-chat-preview/`）；本列 Spec→Build→Verify |
| product inputs | 无独立 PRD 切片；工程约束见 explore brief + `docs/notes/v1-publish-live-技术栈与目录.md` + `docs/protocol/frontend/ui.md` |
| autonomy | stop-after **verify**（`/lx-iterate`）；下一入口独立 `lx-review`；auto_ship: forbidden |
| blast_radius | primarily `frontend/app`（Studio 壳/chat/preview；可加 `react-resizable-panels`）；**不**改 backend/agent；**不**升格 protocol |

## OOS（本 change 具名）

1. 移植 deepseek-harness dockkit / cordis 插件体系、终端、文件树完整右栏  
2. Monaco/CodeMirror 完整 IDE；多文件 revision 文件树 API（本期 Code 用现有 preview HTML 源码）  
3. CopilotKit / TipTap 富文本编辑器 / 另起聊天视觉框架  
4. 营销首包打入 assistant-ui；重做 SSE/发布人闸/Worker  
5. 升格 `docs/protocol/`；Adopt 终裁写进 standing  

## Autonomy（摘要）

- stop-after: **verify**（本 continuum）  
- retry cap: 2  
- irreversible: 无公网 publish / 无数据删除  
- evidence class: local  
- auto_ship: forbidden  

