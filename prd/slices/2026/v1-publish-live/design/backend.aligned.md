# Backend aligned · v1-publish-live

**status:** `aligned`（相对 `backend.md` draft；**不**替代 draft）  
**align:** `.lx/iter/2026.12.1/v1-publish-live/align/` · confirm 2026-12-14  
**evidence:** `backend/`（bind role）

---

## 决策锁（相对 draft Pass-1）

| ID | 对人结论 | 实现态（AS-IS） |
|----|----------|----------------|
| B1 | **keep** 方向；**change** join | Nest 模块化单体 + `GET …/studio` 路由有；`StudioService` 须真正进程内 join |
| B2 | **keep** | Prisma PG + `BlobService`（S3/R2/stub）层已齐 |
| B3 | **keep** 目标；**add** 路径 | `worker.ts` 壳有；须 `POST generate/iterate` 入队+占槽→`taskId` |
| B3b | **keep** 目标；**change** | SSE + `TaskEventBus` 有；须鉴权、项目校验、Worker 扇出 |
| B4 | **keep** 目标；**change** | `jobs` 表有；须 `SKIP LOCKED` 实现（现空转） |
| B5 | **keep** 模型；**change** 行为 | 双指针列有；须晋升/失败不切指针 |
| B6 | **keep** 目标；**add** | 须 Owner publish 路由+守卫；Agent 禁 live_* 路径仍 **UNVERIFIABLE**（无内部实现可验） |
| B7 | **keep** 目标；**change** | cookie-parser / Session 表有；须 consume、HttpOnly、预览凭据、live 匿名 hosting |
| B8 | **keep** 约定；**change** | `@atoms/shared` ulid 有；业务创建须全面接线 |
| B9 | **keep** | 配置/产品级 CDN；不强迫本期写满 CDN 代码 |
| B10 | **keep** 目标；**change** | `PlatformLimits` 表有；须读硬顶/kill |

---

## Schema / catalog / Worker（接受的缺口）

**add：** `idempotency_keys` 表；tasks 每项目至多一行 `running|stopping` 的部分唯一约束。

**add / change catalog：** `GET /me`；项目 create/rename；messages；generate/iterate/stop；`tasks/current`；preview；publish + publish-jobs；live；magic-link token 持久化与 consume/logout 真会话。

**add：** Worker 拉 job → 调 `@atoms/agent` → blob + preview 指针 + 事件总线；Build/Publish 状态机。

**keep：** 模块壳 auth / workspace / project / build / publish / hosting / studio。

---

## 非目标

- 不覆盖 `backend.md` draft  
- 不写独立 BFF；不上 Kafka/全站 WS  
- C 面协议：**UNVERIFIABLE** / `change_c`
