# LandscapeBrief · studio-workspace-ide

## 摘要

1. **你要的不是「更好看的源码 Tab」**，而是 Session 绑定的**模块工程工作区**：模板拷贝 → agent 在拷贝树上改码 → 编译/构建 → 工作台预览；客户端能浏览目录与多文件。
2. **deepseek-harness 可借鉴的四块**：`workspaceFiles`（树/读/监听）+ Document Preview（代码/HTML）+ Browser（含 loopback 活预览）+ `connection` Remote/WebSocket（socket/RPC 面）。
3. **Atoms 现状**（本机 `/p/01M9T0KZ8S4KJK9PECWP8MZMQ3`）：Chat + 静态 revision iframe；「源码」= 只读拉 `index.html`，**无工程树**；agent 政策锁在静态多页 HTML + `FilesystemBackend(taskRoot)`。
4. **模板缺口**：口述「`packages/agent` 有 Next 等模板」与仓库不符——该包主要是 design skills；仓内最接近的模块工程是 `frontend/preview`（Vite）。
5. **专业版关键分叉**：预览走「构建产物进 blob」（演进现状）还是「宿主/WebContainer 起 live server + loopback iframe」（更像 harness Browser）。

## 需求梳理（转述 → 可验边界）

| 用户说法 | 梳理后的能力 | 现状对照 |
|----------|--------------|----------|
| 工作台详情看到工程目录、各种文件 | Session/Project 作用域 **文件树 + 打开文件预览**（多 path） | 仅预览产物 HTML 只读；无 list API/树 UI |
| 有代码模板工程（Next 等） | **Scaffold 目录**（按框架族）在创建会话/任务时 **拷贝** 为可写 workspace | `packages/agent` 无 Next 模板；`frontend/preview` 可作 Vite 种子；agent 仍强制静态站 |
| 用户每次输入 = 在对应拷贝工程上编程 | Agent 工具根 = **该拷贝 root**；迭代改同一棵树，而非每次空白虚拟站 | `taskRoot` + 虚拟 FS 已有，但内容模型是静态 HTML 政策 |
| 编译完前端可预览 | **Build 流水线**产出可服务产物，或 **dev server URL** 注入预览面板 | 现为 agent 写完 → revision blob → `/hosting/preview/:rev/` |
| 借鉴 harness 代码编辑器 | 至少：**树 + 语法高亮只读**；可选 Monaco **可编辑**（人改 vs 仅 agent 写） | 无编辑器；源码 Tab 无高亮树导航 |
| socket 映射工程 | 优先对齐 harness **Client↔Host Remote/WS mux**（文件流、打开资源）；若含 live preview，再叠加 **loopback URL → 预览 iframe** | 现网 REST + SSE/任务事件；无 workspaceFiles 式 socket Remote |

**不在本 explore 终裁**：选哪家编辑器、是否引入 WebContainer、是否 fork harness UI——仅地图。

## 发散轴

1. **工作区生命周期**：注册目录（harness Workspace）vs **模板拷贝沙箱**（Atoms 更贴你的口述）——信号：谁拥有 cwd、fork/归档、多会话是否共享树。
2. **文件呈现深度**：只读树+预览（harness Document Preview）vs 专业可编辑 IDE（Monaco）——信号：人是否改码、与 agent 写冲突策略。
3. **预览运行时**：静态 artifact hosting（Atoms 现路径）vs 宿主进程/端口的 live server + Browser loopback vs 浏览器内 WebContainers——信号：Next SSR/HMR 是否必须。
4. **客户端通道**：加深 REST/SSE vs 引入 harness 式 **socket Remote mux**（list/read/watch）——信号：实时文件变更、大文件分页、二进制。
5. **模板族与 agent 政策**：继续静态 HTML skill 面 vs 放开到 Vite/Next 模块工程（改 `SYSTEM_POLICY` / 构建器）——信号：`packages/agent` 实际资产 vs 愿望清单。

## 候选

见同目录 `candidate-map.md`（12 行内）。本地重心在 harness 文件/预览/连接四件套 + Atoms 基线差距；网络补 WebContainers / Monaco 作为运行时与编辑器备选，不替代 harness 交互模型。

## 通道

- **local OK**：deepseek-harness 包/文档 + Atoms Studio/agent/preview/hosting；本机 Studio 页已 webbridge 实证。
- **network OK**（`fetch_method: mixed`）：webbridge 读本机工作台；direct 读 awesome 索引、Harness 上游、WebContainers、Monaco、webcontainer-core；部分 docs 403/404 已记录。

## 差距一眼

```text
Harness:  Workspace/Session → workspaceFiles → FileTree / DocPreview / Browser(loopback)
                 ↑ Remote/WS connection

Atoms 今: brief → agent(静态 HTML@taskRoot) → blob revision → iframe + 单页只读「源码」

Atoms 目标（梳理）:
  template seed → copy workspace/session
       → agent 改拷贝树 → build|dev
       → Preview(artifact|loopback) + Files UI(树+多文件)
       → （可选）加强 socket/Remote 面承载 files watch
```
