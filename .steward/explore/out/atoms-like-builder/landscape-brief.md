# Landscape brief — atoms-like-builder

## 摘要

- 本 run 扫的是 **Atoms 式 AI 建站** 的技术景观，不是单文可行性。本地清单空，证据几乎全在网络。
- 预览运行时三档：**CSP iframe**（快、盲）、**WebContainers**（浏览器内 Vite/Node，商用要许可）、**microVM**（E2B/CodeSandbox/Fly，保真、按秒/按 VM 计费）。
- 可视化微调不要默认上完整 page builder：Puck 适合「组件库内编辑」；任意 HTML 更接近 iframe 桥 + 小补丁；Grapes 核大、Studio 另有 SDK 面。
- 多 Agent：产品叙事像 Crew；**人闸/可恢复**更像 LangGraph 或 Mastra。awesome 上的 Copilot Agents 清单是 IDE 配方，不是运行时。
- 后端切片：Supabase 是对标默认（Next starter 齐全，Lovable 迁出工具已出现）；PocketBase 更贴「一张表单/一套登录」的 MVP。发布面把 **Preview ≠ live** 做成平台能力（Vercel/Netlify/CF 都有预览 URL）。

## 发散轴

从要求抽出四条正交轴（筛子，不是选型）：

1. **生成物运行时**：站点是 Next SSR、Vite SPA，还是静态 HTML。信号：awesome-nextjs 样板密度、Bolt「Prefer Vite」、托管文对 `output: export` 的限制。
2. **预览执行隔离**：iframe / 浏览器 WASM Node / 远端 microVM。信号：WebContainers 条款、E2B/Fly 计费、agent 能否自开浏览器验收。
3. **点选微调集成**：组件 JSON 编辑器 vs HTML 补丁桥 vs 重型 visual studio。信号：Puck MIT、Grapes Studio、postMessage 协议。
4. **编排与人闸**：角色 crew vs 可中断图 vs 轻量 handoff SDK。信号：HITL/suspend 文档、写连接器前确认。
5. **最小后端与上线面**：BaaS 直连浏览器 + RLS vs 单文件自托管；预览 URL vs 生产 URL。信号：awesome-supabase starters、Atoms「同一项目不能双接」。

## 候选

见 `candidate-map.md`（12 行）。取舍：Next 样板海洋只留「默认生成目标」一行；Copilot Agents 列表不进图。

横切观察：

- **许可**：bolt.diy 本体 MIT，但嵌入 WebContainer API 做付费产品要生产许可（POC 免）。E2B 基础设施 Apache-2.0。Puck 站点声明 MIT。
- **安全**：BaaS 让浏览器持公钥直达表，Agent 漏 RLS 是行业重复事故，不是某一家的 bug。
- **中国创业者约束**：WebContainer/E2B/Vercel 的账号、延迟、支付未在本 run 实测。

## 通道

- local：EMPTY_SOURCE（ensure 空壳）。
- network：`fetch_method: mixed`，状态 OK。webbridge 读 awesome 子图；直连读条款与框架文档。

本文件停在 LandscapeBrief。无 Adopt。
