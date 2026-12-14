# Channel report · v1-publish-live-stack

要求来自 `prd/slices/2026/v1-publish-live/design/`（frontend / backend / agent）。本跑只做技术发散，不改设计锁。

## local

EMPTY_SOURCE

`.steward/explore/local-articles.md` 与 `local-repos.md` 只有注释模板，没有列表项。未把仓库当已读开源库。设计三份是输入要求，不是 local 通道条目。

## network

fetch_method: webbridge

OK

`network_fetch_mode=webbridge_then_direct`。daemon `127.0.0.1:10086` 在跑，扩展已连接。session `explore-v1-publish-live-stack`。种子页与下钻页均由 webbridge `navigate` + `read_page` / `find` / `evaluate` 读到，未改走直连。

种子：`https://github.com/sindresorhus/awesome`（readme 前 12000 字 + 按轴抽链接）。未把 37216 字整树当已读。抽出并用作下钻索引的子图链接：Node.js、React、Next.js、PostgreSQL、Cloudflare、Heroku、Static Website Services、Vue、Svelte、Prisma。实际打开正文的是下面这些，不是那些 awesome 子库全文。

已读（轴对齐）：

- Deep Agents JS overview：`https://docs.langchain.com/oss/javascript/deepagents/overview`（前 9000/17633 字，含自托管 SDK、`createDeepAgent`、虚拟文件系统、`execute` 仅沙箱）
- Cloudflare Workers Limits（2026-11-25）：`https://developers.cloudflare.com/workers/platform/limits/`（前 8000 字：Free CPU 10ms、内存 128MB、HTTP 无墙钟硬顶、`waitUntil` 30s）
- R2 Pricing（2026-12-08）：`https://developers.cloudflare.com/r2/pricing/`（免费档 10 GB-month、Class A 100 万、Class B 1000 万、出站免费）
- Neon Pricing（页脚 2026-12-08）：`https://neon.com/pricing`（Free：1 GB/项目、100 CU-hours/项目、空闲 5 分钟 scale-to-zero、无信用卡）
- PostgreSQL 19 SELECT：`https://www.postgresql.org/docs/current/sql-select.html`（`SKIP LOCKED` 段落：跳过锁不住的行，文档写明适合队列式多消费者）
- Render Free：`https://render.com/docs/free`（前 7000/11999 字）
- Vercel Functions Limits：Hobby 时长单元格为 300s 默认且最大
- Oracle Cloud Free Tier：`https://www.oracle.com/cloud/free/`（Always Free Arm：1500 OCPU 小时与 9000 GB 小时/月，1 或 2 台 VM；AMD 为 2 台 1GB）
- Resend Pricing：Free 3000 封/月、100 封/天
- TanStack Query React Polling：`refetchInterval` 可按状态返回 `false` 停表

未打开正文（只在总图看见名字）：awesome-nodejs、awesome-nextjs、awesome-postgres、awesome-cloudflare、awesome-static-website-services、Heroku、Vue、Svelte、Prisma。通配 DNS 橙云代理页未打开。
