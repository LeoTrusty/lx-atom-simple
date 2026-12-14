# atoms-demo

v1-publish-live 实现仓（pnpm workspace）。选型纪要见 [`docs/notes/v1-publish-live-技术栈与目录.md`](docs/notes/v1-publish-live-技术栈与目录.md)。

## 包

| 包 | 说明 | 端口 |
|----|------|------|
| `@atoms/app` | Next.js 产品壳 | 3000 |
| `@atoms/preview` | Vite 生成站模板（iframe） | 5173 |
| `@atoms/backend` | NestJS API + worker | 4000 |
| `@atoms/agent` | Deep Agents 实现者库 | — |
| `@atoms/shared` | 共享类型 / 错误码 | — |

## 开发

本地**不强制 Docker**。后端需要 Postgres + **Redis**（BullMQ 队列与任务 SSE Stream）。

```bash
pnpm install
pnpm --filter @atoms/shared build
pnpm --filter @atoms/agent build

# 1) Postgres
#    createdb atoms
# 2) Redis（任选）
#    brew services start redis
#    或：pnpm dev:redis   # docker compose up -d redis
# 3) 环境变量
cp backend/.env.example backend/.env
#    按需改 DATABASE_URL；REDIS_URL 默认 redis://127.0.0.1:6379
# 4) Blob：默认 file:../.data/blob（API/Worker 共享目录）

pnpm --filter @atoms/backend prisma:generate
pnpm --filter @atoms/backend prisma:migrate

# 终端各开一个
pnpm dev:backend
pnpm dev:worker
pnpm dev:app
# 可选：pnpm dev:preview
```

内测邮件默认 `MAIL_DRIVER=stub`。无模型 key 时 Worker 写 stub ≥2 页 html。  
构建队列走 **BullMQ**；任务进度 SSE 经 **Redis Stream**（`XADD` / `XREAD`）跨 API↔Worker 扇出，对齐 Perplexica「入队 → Worker → Stream → SSE」。

## 部署（Docker）

单机 Docker（另一台机器 / Nginx 前）见 [`docker/README.md`](docker/README.md) 与根目录 `docker-compose.deploy.yml`。

## 状态

`v1-publish-live` 主路径已接线（auth / studio / build queue / publish / hosting）；验收走 `.lx` → `lx-verify`，未宣称 built。
