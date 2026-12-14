# Candidate map · studio-workspace-ide

行数上限 12。按「工作区生命周期 / 文件呈现 / 预览运行时 / 客户端通道 / 模板族」筛选。

| 候选 | 来源通道 | 切点/为何相关 | 信心 | 未验证 |
|------|----------|---------------|------|--------|
| dsh `workspaceFiles` + `ui-sidebar-files` | local | Session 作用域 list/read/watch + FileTree；专业目录浏览的直接参照 | 高 | 与 Atoms Nest/REST 的适配成本 |
| dsh `ui-sidebar-documentpreview`（Code/HTML） | local | 多格式预览、代码高亮、HTML iframe 策略；对标「查看各种文件」 | 高 | 可编辑 vs 只读产品边界 |
| dsh `ui-sidebar-browser`（loopback） | local | 编译后/dev server 用 iframe 看 `localhost`；「预览」活服务路径 | 高 | Web 默认禁用、嵌入限制 |
| dsh `client-connection` Remote/WS mux | local | 用户口中的 socket 映射面：RPC、事件流、鉴权 loopback | 中高 | Atoms 是否引入同等 mux |
| dsh `ui-workspace` Session/Workspace 分组 | local | 左栏工作区↔会话模型；与「工作台详情可见工程」对齐 | 中 | 目录=注册 path vs 拷贝沙箱 |
| Atoms 现状：blob hosting preview + 源码 Tab | local + webbridge | 基线：静态 revision 预览、单文件只读；专业版的差距清单 | 高 | — |
| Atoms `FilesystemBackend(taskRoot)` + 静态站政策 | local | 今日 agent 编程模型；模板拷贝后需改 root/政策 | 高 | 多框架构建流水线 |
| `frontend/preview` Vite 站 | local | 仓内唯一可见「模块工程」种子（非 packages/agent） | 中高 | 是否升格为 session scaffold |
| WebContainers | network | 浏览器内 Node/dev；无宿主端口映射也能预览框架工程 | 中 | 许可、包体积、Nest 集成 |
| Monaco Editor | network | 专业代码查看/编辑控件 | 中高 | 与只读 Document Preview 分工 |
| StackBlitz webcontainer-core | network | 开源 WC 生态/实现线索 | 中 | 产品化路径 |
| Awesome → Next.js / Editors 子图 | network | 模板族与编辑器生态索引入口 | 低 | 仅索引，未深读子仓库 |
