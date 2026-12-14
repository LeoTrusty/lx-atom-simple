# Candidate map · v1-publish-live-stack

行数 12，等于 `max_candidates`。差配也占行，因为免费部署问题主要死在墙钟和休眠，不列出来会把短函数误当成能跑构建。

| 候选 | 来源通道 | 切点/为何相关 | 信心 | 未验证 |
|---|---|---|---|---|
| TypeScript Node 进程自托管 Deep Agents SDK：`createDeepAgent`，一个实现者，不启子代理；`execute` 只在沙箱后端出现 | network | `agent.md` 已绑定该 SDK。官方 overview：自托管用于自有进程、自定义 backend/checkpointer；文件工具含 read/write/edit；`execute` 仅 sandbox | 高 | 关掉默认 `task` 工具的当前包参数；permissions 规则能否收成「只写本任务目录」 |
| Postgres 单主，`SELECT … FOR UPDATE SKIP LOCKED` 当 build/publish 队列 | network | `backend.md` B4。PG 19 SELECT 写明 SKIP LOCKED 跳过立刻锁不住的行，并点名队列式多消费者 | 高 | `locked_until` 租约 SQL、部分唯一索引「每项目一行 running」在目标托管 Postgres 上的迁移 |
| React 壳 + TanStack Query：`refetchInterval` 在任务终态返回 `false` | network | `frontend.md` D5：进行中 2s、停则停。官方 polling 指南就是函数形式停表，且轮询与 `staleTime` 分开 | 高 | 与路由 loader 的 hydrate、以及「键入不抬整页」是否守住 INP |
| 自托管 Next.js 只做 App 壳（登录/Home/Studio 拆路由，HttpOnly cookie，预览 iframe 不进主包） | network | awesome 总图把 Next.js 标成服务端渲染 React。对齐 D1/D9 与 LCP「壳 SSR 或轻 CSR」 | 中 | 未打开 Next 文档。自托管下路由包体是否落在 200–300KB gz |
| Cloudflare R2 标准类存站点 blob，生命周期丢掉旧 revision | network | 免费档 10 GB-month、出站免费。设计按全留约 1.5GB/天，免费档只够大约一周全留，必须删旧预览 | 高 | 预览短时 cookie / 签名 URL 怎么接到 R2；live HTML 短 TTL 与取消公开后的缓存延迟 |
| Cloudflare Workers 免费档只承担 live 静态读取，不承担构建 | network | Free CPU 10ms/请求，内存 128MB。HTTP 无墙钟硬顶，但响应结束后 `waitUntil` 只有 30 秒，客户端断开可取消在途任务。8 分钟实现者放不进去 | 高 | 按 Host 从 R2 读 HTML 是否稳在 10ms CPU 内 |
| Neon Free Postgres（1GB、100 CU-hours/项目、空闲约 5 分钟 scale-to-zero） | network | 元数据设计远小于 10GB，对得上单主。100 CU-hours 撑不满整月常开小实例，免费用法就是空闲睡觉 | 中 | 轮询会不会把实例叫醒并打穿 100 CU-hours；冷启动相对 800ms 受理；SKIP LOCKED 在 Neon 上的锁行为 |
| Resend Free 发魔法链（HTTPS API）：3000 封/月、100 封/天 | network | D11 / 后端出站信。海滩内测的登录量对得上 100 封/天 | 高 | 国内邮箱到达率 |
| 常驻计算：Oracle Cloud Always Free Arm（1500 OCPU 小时 + 9000 GB 小时/月，1 或 2 台 VM）跑 App 与 Worker 同一 Node 进程 | network | 长进程能覆盖 8 分钟墙钟和本地任务目录。页上 AMD 免费机只有 1GB 内存，不够当构建机 | 中 | 目标区域是否还有 Arm 容量；系统盘够不够放进行中的站点目录；信用卡与区域限制 |
| Render Free Web Service + Free Postgres | network | 能跑 Node，但是 15 分钟无入站就休眠约 1 分钟才醒；磁盘临时；Free Postgres 1GB 且创建后 30 天过期；不支持 one-off jobs；出站 25/465/587 被封；对外 API 或对象存储流量过高可能被停 | 高 | 「service-initiated traffic」会不会在模型 API + R2 上触发暂停 |
| Vercel Hobby Functions 充当构建 Worker | network | 限制页写明 Hobby 函数 300 秒默认且最大。设计墙钟 8 分钟，受理路径还要求 POST 马上返回 | 高 | 300 秒是否包含等待模型的墙钟（页面写的是函数最大时长） |
| 独立 BFF、Kafka、Redis 集群、微前端 | network | 设计规模约 10 QPS 峰值轮询、写小于 5 QPS。awesome 总图有这些平台名，数字对不上本期 | 高 | 无。这是设计已排除的形状，不是漏测的库 |
