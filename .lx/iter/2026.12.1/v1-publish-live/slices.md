# slices · v1-publish-live

**from:** `impl-spec.md` · **order:** risk-first vertical  
**R0:** disk proof in `impl-spec.md`（project-context + autonomy-contract）  
**parallel:** none（write-set 重叠）  
**OOS notice:** 不碰 OpenAPI 升格、C4 Inbox、Vault、点选、覆盖 design draft  

| id | intent | depends-on | write-set | verify | surfaces | risk? |
|----|--------|------------|-----------|--------|----------|-------|
| T1 | 魔法链持久化 + 会话 cookie + `/me` + 当前工作区项目 list/create | — | `backend` auth/workspace/project；`schema` idempotency 可后置 | `pnpm --filter backend build`；手工/单测 cookie | api auth/me/projects；route `/login` `/` | high（鉴权） |
| T2 | studio loader-join 真实现；FE Query 接 bootstrap/list | T1 | `backend` studio；`frontend/app` api/hooks/pages | build FE+BE；studio DTO 非 stub | api studio；route `/p/:id` | med |
| T3a | agent：excludedTools 含 delete；commit 强制路径可被 Worker 调 | —（可与 T1 并行但本表串行） | `packages/agent` | `pnpm --filter @atoms/agent build` + 单测 exclusions | invariant agent tools | high |
| T3b | SKIP LOCKED 队列 + generate/iterate/stop + Worker→agent + SSE 鉴权/扇出 | T1 T3a | `backend` queue/build/worker；schema 单槽 | build；队列 claim 测或脚本 | api generate/events；job build-worker | high |
| T4 | publish job + Owner 守卫 + 指针纪律；FE 人闸 FSM + sandbox | T2 T3b | `backend` publish/hosting；`frontend` gate/publish | build；指针失败不切 | modal gate；api publish；live hosting | high |
| T5 | FE：Chat SSE、生成/迭代接线、构建中条、capabilities | T2 T3b | `frontend/app` studio-chat/preview/home | build；手工流或 stub 流 | route Studio；stream | med |

**Checkpoints**

| after | gate |
|-------|------|
| T1 | 能 magic-link consume → 见 `/me` 与空项目列表 |
| T3b | POST generate 返回 taskId；Worker 能跑到终态（模型可 stub） |
| T4 | Owner publish 改 live；非 Owner 403；失败指针不变 |

**Stop →** `lx-verify`（本列不宣称 `built`）

## Build progress（2026-12-14）

| id | status | notes |
|----|--------|-------|
| T1 | DONE | magic-link persist + session cookie + `/me` + projects list/create/rename |
| T2 | DONE | studio join 真查库；FE Query 接 Home/Studio |
| T3a | DONE | `IMPLEMENTER_EXCLUDED_TOOLS` 含 delete；`agent-tools.spec` 绿 |
| T3b | DONE | SKIP LOCKED + generate/iterate/stop + Worker；stub ≥2 html；FE `useTaskStream` 接 SSE，失败则 taskGet 兜底 |
| T4 | DONE | Owner publish/job + 指针；FE 人闸 FSM；beachhead `publicUrl`/`previewUrl` 均可打开 `/v1/hosting/*` |
| T5 | DONE | Chat messages/iterate/stop + SSE 增量气泡；iframe sandbox；capabilities |

**Self-check：** 先前 build 绿；concerns 补丁后建议再 `pnpm --filter @atoms/app build`。  
**未宣称 `built`。** 下一入口：`lx-verify`。
