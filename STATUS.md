# Status

当前态与分歧。愿望/路线图不写入 standing/protocol。

| 日期 | 状态 | 分歧 / 备注 |
|------|------|-------------|
| 2026-12-14 | marketing-nav-header built | 官网顶栏：关于→案例→工作台→开始创作(主CTA)→登录；轻滚动加深+hover 下划线。待独立 `lx-review`。 |
| 2026-12-14 | design-skill-studio built | Project.`designSkillId`（默认 clean）+ agent skills 注入；首页选 skill 直达 `/p`；Studio 选盘/会话栏；已删 `/home`（about→`/p`）。待独立 `lx-review`。 |
| 2026-12-14 | FE UI 协议初入 | `docs/protocol/frontend/{ui,components}.md`：栈锁 / token / 壳 + 通用件清单；MAP/READ-MAP 已挂。 |
| 2026-12-14 | deps + SSE/blob/agent 骨架 | Config/zod/helmet、`GET …/tasks/:taskId/events`（AI SDK UI Message Stream）、S3 blob、`createImplementer`（Deep Agents，关 GP/`task`/`execute`）已接线并 `pnpm` build 通过。Auth/项目/入队/Worker 调 agent 仍未做。 |
| 2026-12-14 | Build 列落地（待 verify） | `build/v1-publish-live`：auth 会话、studio join、SKIP LOCKED Worker（无 key 走 stub 站）、publish 指针、FE Home/Studio/人闸。SSE 客户端与完整 e2e/DB migrate 待 `lx-verify`。未宣称 built。 |
| 2026-12-14 | blob + SSE 跨进程 | `BLOB_ENDPOINT` 支持 `file:` 共享目录 / S3；早期 PG NOTIFY 扇出。 |
| 2026-12-14 | BullMQ + Redis Stream | 构建/发布入队改 BullMQ；任务事件 Redis Stream → SSE XREAD；agent `streamEvents` 推 text-delta；需 `REDIS_URL`。 |
