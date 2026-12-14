# Docker 单机部署

本目录 + 根目录 `docker-compose.deploy.yml`：在另一台机器上跑 **Postgres + Redis + API + Worker + App**。  
本地开发仍用根目录 `docker-compose.yml`（仅 Redis/MinIO）。**Nginx 反代不在此范围。**

## 进程

| 服务 | 镜像 | 说明 |
|------|------|------|
| `postgres` | 官方 | Prisma 数据 |
| `redis` | 官方 | BullMQ + 任务 SSE Stream |
| `api` | `Dockerfile.backend` | Nest `dist/main.js`；启动时 `prisma migrate deploy` |
| `worker` | 同 api 镜像 | Nest `dist/worker.js`；与 api **共享** `/data/blob` volume |
| `app` | `Dockerfile.app` | Next standalone（`output: "standalone"`） |

`frontend/preview` 是生成站种子，**不**作为独立服务部署；预览走 API hosting + blob。

## 前提

- Docker Compose v2；镜像基于 **Node 22**（与仓库 `pnpm@11.28.5` 一致）。
- 代码须含 `backend/src/modules/build/`（曾被裸 `build` ignore 误伤；已改为只忽略根目录 `/build`）。

## 步骤

```bash
# 1. 配置
cp docker/deploy.env.example docker/deploy.env
# 编辑：POSTGRES_PASSWORD / COOKIE_SECRET / APP_ORIGIN / NEXT_PUBLIC_API_BASE

# 2. 构建并启动
docker compose -f docker-compose.deploy.yml --env-file docker/deploy.env up -d --build

# 3. 看日志
docker compose -f docker-compose.deploy.yml --env-file docker/deploy.env logs -f api worker app
```

健康检查：`GET http://127.0.0.1:4000/v1/healthz`  
App：`http://127.0.0.1:3000`

## 环境变量要点

- `NEXT_PUBLIC_*` 在 **构建 app 镜像时**写入；改 API 公网地址后必须 **重建 app**。
- `APP_ORIGIN` 必须等于浏览器打开 App 的 origin（含协议/端口），否则 CORS/Cookie 会挂。
- 单机默认 `BLOB_ENDPOINT=file:/data/blob`（compose 已写死）；api/worker 挂同一 volume。
- 无模型 key 时 Worker 仍会写 stub 站（≥2 页 html）。

## 常用命令

```bash
# 停
docker compose -f docker-compose.deploy.yml --env-file docker/deploy.env down

# 清数据卷（会丢库与 blob）
docker compose -f docker-compose.deploy.yml --env-file docker/deploy.env down -v

# 只重建 backend
docker compose -f docker-compose.deploy.yml --env-file docker/deploy.env up -d --build api worker
```

## 后续 Nginx

把 `APP_BIND` / `API_BIND` 留在 `127.0.0.1`，由宿主机 Nginx 反代到 `3000` / `4000`；SSE 需关闭或拉长 proxy buffering。配置另开一轮。
