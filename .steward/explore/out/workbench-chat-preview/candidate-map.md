# Candidate map — workbench-chat-preview

| 候选 | 来源通道 | 切点/为何相关 | 信心 | 未验证 |
|------|----------|---------------|------|--------|
| 接线已装 `@assistant-ui/*`（Thread + Markdown + Avatar 组合） | local + network | 依赖与 stub 已在；协议/笔记已锁首选；缺的是 UI 接线非新框架 | 高 | 与现有 Nest SSE/`messagesList` 的 ExternalStore/自定义 transport 适配量 |
| AI SDK UI + 自拼 shadcn 气泡 | local + network | 控制度最高；已有 `react-markdown`/`rehype-sanitize`；笔记里的备选 | 中 | 头像/流式/钉底要自建，易与已锁 assistant-ui 双轨 |
| shadcn AI / registry 聊天块 | network | 与现 UI 族同视觉；能力通常弱于 assistant-ui | 中 | 与 `@assistant-ui` 并存时包体积与样式分叉 |
| prompt-kit | local notes | 漂亮原子件；协议层仍要自接 | 低 | 与栈锁「不另起组件族」张力 |
| CopilotKit 等重运行时壳 | local notes（反例） | 易拖进另一套 agent 边界 | 低 | 与 Deep Agents / Nest worker 宿主打架（笔记已排除） |
| Studio 破 `max-w-6xl` / 全宽工作台壳 | local | `AppShell` 内容区 `max-w-6xl` + `lg:grid-cols-2` 是「预览偏小」主因之一 | 高 | 营销/home 是否共用壳需路由级分流 |
| shadcn `Resizable`（`react-resizable-panels`）Chat\|Preview | network | 同族补件；可拖宽预览；行业常见 chat+preview 分栏 | 高 | 窄屏叠层/持久 layout 未在本仓试装 |
| 轻量 Preview\|Code Tab（源码只读 + iframe） | network + local pattern | 对标 shadcn AI split-panel 的 Preview/Code；不必搬整套 IDE | 高 | revision 文件列表/读 blob API 本仓尚无 |
| deepseek Browser tab 模式（iframe + sandbox） | local deepseek-harness | Web 预览：独立 tab、history、sandbox；与现 iframe 同构 | 高 | Desktop webview 路径对本仓 Web App 不适用 |
| deepseek Document Preview（代码/MD/HTML 渲染器注册表） | local deepseek-harness | Code 侧参考：多渲染器切换、源码行号、HTML 静/动双模式 | 中 | 依赖 dockkit/cordis/Host 读文件；整包移植过重 |
| deepseek dockkit 右栏多工具（files/terminal/browser） | local（反例偏重） | 完整「工作区旁挂」；远超「网页/代码切换」 | 低 | 插件体系与本仓 Next feature 岛不匹配 |
| Monaco / CodeMirror 作 Code 面板 | network 常识轴 | 语法高亮体验；可后置 | 中 | 首包体积；静态 HTML 多页未必需要完整编辑器 |
