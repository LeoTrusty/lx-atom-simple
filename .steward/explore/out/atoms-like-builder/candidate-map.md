# Candidate map — atoms-like-builder

上限 12。按切点相关度取舍：丢掉 awesome 里大量 Next 样板与 Copilot instruction 清单。

| 候选 | 来源通道 | 切点/为何相关 | 信心 | 未验证 |
|------|----------|---------------|------|--------|
| Next.js App Router 作为生成物默认运行时 | network（awesome-nextjs + 托管文） | 生态与发布预览（Vercel 重力）最大；Atoms 对标含多页站 + 薄后端 | 中 | 本产品是否必须 SSR；v0 式 Vercel 原语锁 |
| Vite 预览 + 静态/薄服务端作为更轻生成目标 | network（Bolt 系统约束、托管文） | WebContainer 文档明确 Prefer Vite；静态导出避开 Next 适配税 | 中 | 登录/表单切片能否不碰 SSR |
| StackBlitz WebContainers | network（bolt.diy、webcontainers.io） | 浏览器内 Node/Vite/HMR，预览零 VM；Bolt 同族 | 高 | 生产商用必须 API license；定价未读到数字 |
| E2B Firecracker 沙箱 | network（E2B docs、Fly 沙箱比价） | 真 Node/Playwright 自检；Apache-2.0 可自建；按秒计费 | 中 | Hobby 连续 1h 是否够一次建站会话 |
| CodeSandbox SDK / Fly Sprites | network（SDK 定价、Fly 比价） | 可 fork/休眠的 microVM；持久预览会话 | 中 | Together 收购后合同；与生成物栈耦合 |
| Puck（MIT React 可视化编辑器） | network（puckeditor.com） | 组件约束内点选改 props；JSON 自持；声明 MIT | 中 | 对「任意生成 HTML」而非组件库是否失效 |
| GrapesJS / Studio SDK | network（Grapes 博文/SDK） | HTML/CSS 真源 + 拖拽 + 可嵌 AI chat；OSS 核 + 商用 SDK | 中 | Studio SDK 授权与自托管边界未读合同全文 |
| iframe postMessage 点选桥（htmlstudio / b10cks 类） | network（搜索命中模式） | 给预览打 `data-*` id、hover/click、补丁回写，复杂改动进 Chat | 低 | htmlstudio 仓库几乎无 star；需自研还是抄协议 |
| LangGraph（图 + checkpoint + interrupt） | network（框架对比文） | 规划→生成→修→人闸与产品多 Agent 闭环同构；可持久恢复 | 中 | Python 重；TS 图是否够用未对照本仓 |
| Mastra（TS workflow suspend/resume） | network（mastra.ai HITL 文档） | 同栈 TS、工具审批、快照存储，贴「写操作人闸」 | 中 | 与具名多 Agent 角色模型是否够表达 |
| CrewAI 角色团队 | network（Crew 对比文） | 产品面八角色叙事可直接映射 crew；HITL 简单 | 中 | 对精确分支/发布门控偏弱 |
| Supabase（官方 Next starter）vs PocketBase | network（awesome-supabase + BaaS 对比） | Atoms 对标即 Cloud 或 Supabase 二选一；PocketBase 单文件适合 MVP 表单/登录 | 中 | RLS 被 Agent 写漏的产品闸未设计；Atoms Cloud 等价物未扫 |
