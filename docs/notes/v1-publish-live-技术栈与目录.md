# v1-publish-live · 项目结构与技术栈

**status:** `notes`（unmanaged，非协议面）  
**slice:** `prd/slices/2026/v1-publish-live`  
**依据:** `design/frontend.md` · `design/backend.md` · `design/agent.md` · 技术发散 `.steward/explore/out/v1-publish-live-stack/` · 会话定稿  
**脚手架：** 已按本文落地 pnpm workspace（`create-next-app` / `create-vite` / `@nestjs/cli`）；业务按 §5 接线。  
**依赖接线（2026-12-14）：** backend 已接 `ulid`/`zod`/`@nestjs/config`/`helmet`、`ai` UI Message Stream SSE（`GET …/tasks/:taskId/events` + 进程内 `TaskEventBus`）、`@aws-sdk/client-s3` blob（无 endpoint 时 stub）；`packages/agent` 已接 `deepagents` + LangChain（DeepSeek OpenAI 兼容 / Gemini）+ `FilesystemBackend`（`generalPurposeAgent: false`）。

本文只记**实现选型与目录约定**。产品能力与决策锁仍以切片 design 为准。

---

## 1. 总览

| 面 | 选型 | 形态 |
|----|------|------|
| 包管理 | **pnpm** workspace | 根目录 `pnpm-workspace.yaml` |
| 产品壳 App | Next.js + React + TanStack Query + Zustand（仅 client）+ Tailwind + shadcn/ui + Motion + **Vercel AI SDK** | `frontend/app` |
| Chat 传输 | **流式直出**（AI SDK Data Stream / SSE）；任务元数据仍可短轮询作兜底 | 见 §2.1b |
| 生成站 / 预览沙箱 | Vite 静态多页（轻量 Tailwind 或纯 CSS） | `frontend/preview` |
| API + 队列 Worker | NestJS 模块化单体 + Prisma + Postgres + 对象存储 | `backend` |
| 实现者 Agent | Deep Agents JS（`createDeepAgent`），库而非对外 HTTP | `packages/agent` |
| 登录（内测） | 魔法链 API 形状 + **stub 链接**（不发真邮件） | `auth` 模块 |
| 模型 | DeepSeek **或** Gemini（环境变量切换；先钉一个跑通） | 仅 Worker |

**硬边界：** App / 预览 origin / live 子域分源。浏览器只打后端 REST catalog（含流式路由）。Agent **无** publish 凭证；改 `live_*` 只在 Owner 的 publish API。

**design 已同步（2026-12-14）：** `frontend.md` D5、`backend.md` B3b + `GET …/tasks/:taskId/events`、`agent.md` Run 生命周期改为 **per-task SSE**（AI SDK Data Stream）；`taskGet` / 发布 job 仍短轮询兜底；**无**全站 WebSocket。

---

## 2. 仓库目录

```text
/
├── frontend/
│   ├── app/                      # Next.js — 登录 / Home / Studio
│   └── preview/                  # Vite — 生成站模板 / 进 iframe 的静态多页
├── backend/                      # NestJS — HTTP + build/publish worker
├── packages/
│   ├── agent/                    # Deep Agents 实现者（仅 Build Worker 依赖）
│   └── shared/                   # 可选：错误码 / DTO 类型（无密钥、无 SQL）
├── package.json                  # pnpm workspace 根
├── pnpm-workspace.yaml           # packages: frontend/* · backend · packages/*
├── pnpm-lock.yaml
├── prd/                          # 产品草稿（unmanaged）
└── docs/notes/                   # 本类纪要
```

**包管理：只用 pnpm**（`pnpm install` / `pnpm -r …`；不用 npm/yarn 装依赖）。

### 2.1 `frontend/app`（Next.js）

```text
frontend/app/
├── package.json
├── next.config.ts
└── src/
    ├── app/                      # /login · / · /p/[projectId]
    ├── components/
    ├── features/                 # home-brief · studio-chat · studio-preview · gate-dialog
    ├── api/                      # 唯一拼 path / cookie / DTO→domain
    ├── stores/                   # 仅 client：composer、viewport、人闸 FSM
    ├── hooks/                    # TanStack Query + AI SDK useChat（流式）
    └── styles/
```

| 依赖面 | 技术 |
|--------|------|
| UI | Tailwind + shadcn/ui（Radix）+ Motion + Lucide |
| Chat 流式 | **`ai`（Vercel AI SDK）** + `@ai-sdk/react`（`useChat` / 自定义 transport） |
| Chat 列表 | **`@tanstack/react-virtual`**（钉底 + 虚拟列表） |
| 校验 / 时间 / ID | **`zod`** · **`date-fns`** · **`ulid`** |
| Markdown 展示 | `react-markdown` + `rehype-sanitize`（有限 markdown，非富文本编辑器） |
| 服务端状态 | TanStack Query（项目 / studio / live / 任务终态）；Chat **token 流不走 Query** |
| 客户端状态 | Zustand **仅**草稿 / 预览 viewport / 人闸相位 / chat 钉底 |
| 响应式 | AppShell + Studio 双栏；窄屏可叠层；预览可切窄屏 viewport（主编辑面仍是桌面） |

**禁止：** 把 `previewHtml`、项目列表、`live.status` 镜像进 Zustand。Composer / brief 仍为 **textarea**（不做 TipTap 富文本）。

### 2.1b Chat 流式与气泡套件

**传输形状（意向）：**

1. `POST …/generate|iterate` 仍快速受理 → 返回 `taskId`（守 800ms 受理 SLO）。  
2. 浏览器立刻连 **流式端点**（推荐 AI SDK Data Stream Protocol，Nest 上 SSE/`text/event-stream`，或 Next Route 仅作同仓透传——**不**另起 BFF 服务进程）。  
3. Worker 里 Deep Agent 的 token / 计划短句 / 工具收据 **推入该流**；落库 `messages` 仍是权威，刷新后靠 Query 拉历史。  
4. 流断开：可重连同一 `taskId`；任务状态可用短轮询兜底（停则停）。

**气泡 / 线程 UI 套件对比（选型参考）：**

| 候选 | 与 AI SDK | 适合本期？ | 备注 |
|------|-----------|------------|------|
| **[assistant-ui](https://www.assistant-ui.com/)** | 一等公民 | **首选试装** | Thread / Composer / Markdown；可自定义 transport，贴「左 Chat」 |
| **[AI SDK UI + 官方 chatbot 模板组件](https://sdk.vercel.ai/docs/ai-sdk-ui/chatbot)** | 原生 | 备选 | 自己用 shadcn 拼气泡成本低；控制度最高 |
| **[shadcn AI / registry 聊天块](https://ui.shadcn.com/)** | 通常配 AI SDK | 备选 | 与现有 shadcn 视觉一致；能力不如 assistant-ui 完整 |
| **[prompt-kit](https://www.prompt-kit.com/)** | 可接 | 可看 | 偏漂亮原子组件；协议层仍要自己接 AI SDK |
| **CopilotKit** | 自有运行时偏重 | **不优先** | 易带进另一套 agent/runtime，和 Deep Agents 宿主边界打架 |
| Stream / Sendbird 等 IM | 无关 | **不做** | 托管 IM，不是「生成站 Studio」 |

**已定：** 气泡层用 **assistant-ui**（Studio 已挂本地 stub 流）。传输层接 **Vercel AI SDK** Data Stream（C1）。不引入富文本编辑器。

### 2.2 `frontend/preview`（Vite）

```text
frontend/preview/
├── package.json
├── vite.config.ts
├── index.html
└── src/
    ├── pages/                    # ≥2 页可导航
    ├── styles/                   # 生成站响应式
    └── scripts/                  # 表单须标明「本期不保存」
```

- **不要**把 App 的 shadcn / cookie / Query 打进用户站。
- 构建产物进对象存储（`sites/{projectId}/rev/{revisionId}/…`）；预览与 live 共用不可变前缀，差别是指针与主机。

### 2.3 `backend`（NestJS）

```text
backend/
├── package.json
├── prisma/
│   └── schema.prisma
└── src/
    ├── main.ts                   # HTTP 入口（一期可同进程起 worker）
    ├── worker.ts                 # 可选：同镜像第二入口
    ├── http/                     # /v1 路由 · session · CSRF
    ├── modules/
    │   ├── auth/
    │   ├── workspace/
    │   ├── project/
    │   ├── build/                # 入队、task 槽；不改 live_*
    │   ├── publish/              # 仅此改 live 指针
    │   ├── hosting/              # preview / live 读 blob
    │   └── studio/               # 进程内 loader-join（只读各模块）
    └── infra/
        ├── db/                   # Prisma；队列用 $queryRaw + SKIP LOCKED
        ├── blob/                 # R2 / S3 兼容
        ├── mail/                 # 内测：StubMail（日志 / 非生产回传链接）
        └── queue/                # lease / heartbeat / attempts
```

| 层 | 技术 |
|----|------|
| 框架 | NestJS（TypeScript） |
| ORM | **Prisma**（`SKIP LOCKED` 走 raw SQL） |
| DB | Postgres 单主 |
| 队列 | 同库 `jobs` 表，`FOR UPDATE SKIP LOCKED` |
| Blob | Cloudflare R2（或兼容 S3） |
| 邮件 | 内测 stub；正式再接 Resend 等 |

### 2.4 `packages/agent`

```text
packages/agent/
└── src/
    ├── createImplementer.ts      # createDeepAgent：无 task、无 execute
    ├── tools/                    # ls/glob/grep/read/write/edit → 任务根
    ├── policy/                   # 系统政策、三要素/违禁规则入口
    ├── workspace/                # 每 task 隔离 / 虚拟 FS
    ├── commit.ts                 # 宿主收据：≥2 html → blob → 只交 preview
    └── checkpointer.ts           # 仅本 taskId
```

| 项 | 定稿 |
|----|------|
| 运行时 | Deep Agents JS |
| 调用方 | 仅 Build Worker |
| 模型 | `MODEL_PROVIDER=deepseek\|gemini` + 对应 API key |
| 完成谓词 | 宿主收据；模型自称「已上线」无效 |

Publish worker **不**依赖本包。

---

## 3. 运行与部署（海滩 / 内测）

| 组件 | 建议 |
|------|------|
| 常驻 Node（API + Worker） | 可跑长墙钟的虚机（如 Oracle Always Free Arm）；勿把 8 分钟构建放进会休眠的免费 Web 或 300s 函数 |
| Postgres | 同机或托管单主（注意免费档 scale-to-zero / 过期限制） |
| 站点 blob + live | R2；免费档需生命周期删旧 revision |
| 登录 | stub 魔法链链接即可；不依赖 SMTP |
| 模型账单 | DeepSeek / Gemini API，不在对象存储免费档内 |

三套主机名：`app`（壳）· `preview`（鉴权预览）· `*.sites`（匿名 live）。

---

## 4. 定稿对照表

| 决策 | 结论 |
|------|------|
| 包管理 | **pnpm** workspace |
| 前端壳 | Next.js |
| 生成站工具链 | Vite 静态多页 |
| UI（App） | Tailwind + shadcn/ui + Motion |
| Zustand | 引入，仅 client 面 |
| Chat 传输 | **流式直出** + **Vercel AI SDK**（`ai` / `@ai-sdk/react`） |
| Chat 列表 / 校验 / 时间 / ID | `@tanstack/react-virtual` · `zod` · `date-fns` · `ulid` |
| Chat 气泡套件 | **assistant-ui**（`@assistant-ui/react` + `react-ai-sdk` + `react-markdown`）已接入 `@atoms/app` |
| Markdown | 有限渲染 + sanitize；**无**富文本编辑器 |
| 后端 | NestJS 模块化单体 |
| ORM | Prisma |
| Agent | Deep Agents JS 库 |
| 登录 | 魔法链契约 + 内测 stub 链接 |
| 邮件厂商 | 内测不做；正式再接 |
| 模型 | DeepSeek 或 Gemini（先钉一个） |
| 独立 BFF / Kafka / Redis 集群 / 微前端 | 不做 |

---

## 5. 实现顺序（与切片一致）

1. 登录 stub + 工作区 + 项目 + Chat 壳  
2. 生成多页预览（C1）  
3. 对话迭代 + 单任务 + 停止（C2）  
4. Publish / Update / 取消公开（C3）

1–3 可对内；对外称第一期完成须含 4。
