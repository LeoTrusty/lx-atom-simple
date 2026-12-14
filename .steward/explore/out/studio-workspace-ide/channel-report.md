# Channel report · studio-workspace-ide

技术要求（转述）：在 Atoms Studio 工作台详情（`/p/:projectId`）做「专业版」工程工作区——借鉴 deepseek-harness 的代码查看与 socket/Remote 面；以模块工程模板为种子，会话内拷贝后由 agent 按用户需求改码，编译后可预览；客户端可见目录树与多文件。

## local

OK

| 源 | 结果 |
|----|------|
| `.steward/explore/local-articles.md` → `/Volumes/WD_BLACK/优秀agent源码/deepseek-harness` | 读 README/AGENTS、`docs/web-ui/rightbar.md`、`packages/client/{ui-sidebar-files,ui-sidebar-documentpreview,ui-sidebar-browser,connection,ui-workspace}`、`packages/api/workspace-files` |
| `.steward/explore/local-repos.md` | 空清单 → 未另加 repo（harness 已由 articles 路径覆盖） |
| 本仓 `frontend/app` Studio · `packages/agent` · `frontend/preview` · `backend` hosting/studio | 对照现状：Chat+静态预览、源码只读单页、`FilesystemBackend(taskRoot)`、blob revision 预览 |
| 本机 `http://localhost:3000/p/01M9T0KZ8S4KJK9PECWP8MZMQ3` | webbridge 实读：Chat + Preview；「源码」= `INDEX.HTML · 只读`，无文件树 |

要点信号：

- Harness：**Session 工作区文件**（`workspaceFiles.list/read/readBytes/changes`）+ **FileTree** + **Document Preview（含代码高亮）** + **Browser tab（含 loopback HTTP）** + **connection WebSocket/Remote mux**。
- Atoms 现状：agent 写虚拟路径静态站 → revision blob → iframe 预览；「源码」拉 preview HTML，不是工程树。
- 用户称 `packages/agent` 有 Next 等模板工程：本地仅见 `skills/design/*` 与静态站政策；最接近的模块工程是 `frontend/preview`（Vite）。

## network

fetch_method: mixed

OK

| 阶梯 | 结果 |
|------|------|
| webbridge | daemon `127.0.0.1:10086` 可用；session `explore-studio-workspace-ide` 导航本机 Studio 并 snapshot（网页/源码态） |
| direct | `awesome` raw README 200；`deepseek-ai/deepseek-harness` 200；`webcontainers.io` 200；`stackblitz/webcontainer-core` 200；`microsoft.github.io/monaco-editor` 200；CodeSandbox docs 403；monaco readthedocs 404 |

轴匹配下钻（未整树 awesome）：Editors / Frontend / Next.js / WebAssembly / VS Code / Generative AI 等索引条目；深读切到 WebContainers、Monaco、Harness 上游页。
