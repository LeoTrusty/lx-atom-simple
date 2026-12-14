# meta · v1-publish-live

| 字段 | 值 |
|------|-----|
| iteration | `2026.12.1` |
| change_id | `v1-publish-live` |
| type | `iterate`（脚手架已在；补齐 C1–C3 可运行闭环） |
| secondary | align 已完成（design `*.aligned.md`）；本列只 Spec |
| product inputs | `${prd_root}/slices/2026/v1-publish-live/README.md` · `handoff.md` · `rules/features.md` · `design/{frontend,backend,agent}.md` + `*.aligned.md` |
| autonomy | Build 已跑；stop after Build → `lx-verify`；`auto_ship: forbidden` |
| blast_radius | multi-package：`frontend/app` · `backend` · `packages/agent` · `packages/shared` |

## OOS（本 change 具名）

1. C4 提交 Inbox / 表单落库（表单可渲染须标「本期不保存」）  
2. 密钥 Vault、连接器 OAuth、`#` 引用  
3. 点选编辑、自定义域、Git、Stripe、Race、SEO/Ads、模板市场、原生 App  
4. 额度账本 / 充值 UI（仅硬顶 +「暂时无法生成」）  
5. 多工作区产品化、独立 BFF、Kafka、全站 WebSocket  
6. 升格 `docs/protocol/` / 手写整份 OpenAPI 作为本期必交（契约暂以 design catalog + Prisma 为工程 SoT；正式 OpenAPI = `change_c`）  
7. 重跑 `cn-*-design` Compose；覆盖 design draft  

## Autonomy（摘要）

- stop-after: **Build**（下一入口 `lx-verify`）  

- retry cap: 2（Build 阶段）  
- irreversible: 公网 publish / unpublish（须 Owner 人闸；Agent 无凭证）  
- evidence class: local（单测/集成 + 手工旅程）→ review 后才 ready-for-PR  
