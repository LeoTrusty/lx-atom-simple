# Landscape brief · v1-publish-live 实现栈与免费部署

## 摘要

- 设计锁已经定了形状：一个 TypeScript 进程里的模块化单体、Postgres 队列表、对象存储里的静态站、浏览器只轮询、实现者用 Deep Agents JS 且不能发布。
- 证据最贴的一簇是：Node 上自托管 `createDeepAgent`（关掉子代理，不给 `execute`）+ Postgres `SKIP LOCKED` + React 壳用 TanStack Query 做 2 秒轮询 + R2 存不可变 revision + Resend 发魔法链。
- 免费部署要拆开：live 静态走 Cloudflare（R2，必要时用 Workers 只做读），8 分钟构建放在不休眠的虚机上。Oracle Always Free 的 Arm 额度（1500 OCPU 小时与 9000 GB 小时/月）是读到的常驻机器；Render Free 会睡，Vercel Hobby 函数最长 300 秒，Workers 免费档 CPU 只有 10 毫秒。
- 模型调用不在这些免费档里。设计里单次成功任务上限约 2 美元、海滩约 300 构建/天，那是另一张账单。
- R2 免费 10 GB-month 只够「留最近若干 revision」。按设计全留约 1.5 GB/天，大约一周打满。

## 发散轴

要求重述：登录用户用一句话生成可预览的多页静态站，对话再改一刀，Owner 人闸后发布到平台子域；外人匿名打开 live。同时一个主构建，墙钟按 8 分钟计，受理 p95 按 800 毫秒计，峰值轮询大约 10 QPS。

1. **进程与语言。** 在源里找：Deep Agents JS 是否明确可以自托管在自己的进程里，以及 `execute` / 子代理是不是默认能力。信号要能对上「一个实现者、无发布凭证」。
2. **壳与新鲜度。** 在源里找：谁能做服务端渲染或轻客户端渲染、按路由拆包、HttpOnly cookie，以及谁能「进行中每 2 秒拉一次、终态停表」。
3. **状态与产物。** 在源里找：Postgres 是否把 `SKIP LOCKED` 写成队列用法；对象存储免费档的容量和出站费，是否扛得住不可变 blob 而不是把 HTML 塞进数据库。
4. **免费档墙钟（反例轴）。** 在源里找：免费计算会不会在 15 分钟空闲后睡觉、函数会不会在 300 秒或 10 毫秒 CPU 处被掐、数据库会不会 30 天过期。8 分钟构建和「POST 立即返回」同时成立，才算对得上。
5. **登录信。** 在源里找：魔法链能否走 HTTPS API。免费 Web 常封 SMTP 25/465/587，这是 Render 文档里写明的。

## 候选

### 应用与实现者

浏览器侧用 **React + TanStack Query**。轮询指南允许 `refetchInterval` 返回 `false`，这和「任务停了就停轮询」是同一件事。服务端缓存用设计里的 query key（`me`、`projects`、`studio`、`task`），不要把预览 HTML 或 `live.status` 放进另一套全局 store。

App 与 Worker 放在 **同一个 Node 进程**（或同一部署单元里的两个循环）：REST 受理只做校验、占槽、插队；Worker 再 `createDeepAgent`。官方 overview 把自托管 SDK 定义成「跑在你自己的进程或容器里，自带 backend 和 checkpointer」。checkpointer 只活在这一次 `taskId`，产品指针仍在 Postgres。默认能力里有子代理和沙箱 `execute`；本期要把它们留在关闭状态，文件工具收在任务目录。

壳的服务端渲染，总图里对得上的名字是 **Next.js**（服务端渲染 React）。这次没有打开 Next 文档，所以它是中信心候选：自托管可以，不要把构建 Worker 放进 Vercel 函数。预览用独立 origin 的 iframe，live 用 `*.sites` 主机，两套都不要进 App 路由树。

### 数据

**Postgres 单主 + `FOR UPDATE SKIP LOCKED`。** 文档原文用途就是队列式多消费者跳过已锁行。会话、工作区、项目、任务、消息、live 指针留在库里。Neon Free 给出 1 GB 和每月 100 CU-hours，并在空闲约 5 分钟后 scale-to-zero，和「元数据很小」对得上，和「整月常开还要守 800 毫秒」有张力。库也可以装在常驻虚机上，避开这份睡觉。

**站点文件进 R2。** 免费档 10 GB-month、出站免费。键用设计里的 `sites/{projectId}/rev/{revisionId}/…`。预览和 live 共用不可变前缀，差别是指针和主机。要留在免费档，就得删掉旧预览 revision，不能按 0.5 TB/年全留。

### 免费部署

三块分开算，合成一条海滩路径：

1. **常驻 Node（App API + 队列 Worker + 任务目录）**放在 Oracle Always Free 的 Arm 额度上：每月 1500 OCPU 小时和 9000 GB 小时，可做成 1 台或 2 台 VM。页上的 AMD 免费机是 1/8 OCPU 和 1 GB 内存，不当构建机。容量随区域变化，开通要卡，这页写了容量限制。
2. **Postgres**用这台 VM 自带的 Postgres，或用 Neon Free。自带库没有 30 天过期；Neon 省运维但会在空闲后睡。
3. **Blob 与 live**用 R2。live 的 CDN 用 Cloudflare 拉源或用 Workers 只做「按 Host 读对象」。Workers 免费档不要跑模型。取消公开靠 origin 返回 410，CDN 短 TTL 内仍可能看到旧页，这是设计已经接受的延迟。
4. **魔法链**用 Resend 的 HTTPS API，Free 为 3000 封/月、每天 100 封。内测够用；真到 1000 DAU 天天发信会撞日限额。

另外两条免费路径读完后对不上本期：

- **Render Free**：Node 能跑，但 15 分钟没有入站流量就休眠，本地盘在休眠和重新部署时清空，Free Postgres 创建满 30 天过期，也不能跑独立的 one-off job。构建中的任务目录和「无人访问时 Worker 仍要收尾」都会撞上。
- **Vercel Hobby**：函数最长 300 秒，短于 8 分钟墙钟。它可以当壳的托管讨论对象，不能当构建机。本次没有把「壳部署到 Vercel、Worker 部署到虚机」列成另一行，因为设计要的是一个单体进程，拆成两个平台会多出一个网络边界。

模型密钥只放在 Worker 上。浏览器不看 tool schema。

## 通道

- **local：** `EMPTY_SOURCE`。文章清单和本地库清单都是空模板。
- **network：** `fetch_method: webbridge`，状态 `OK`。种子是 awesome 总图，只按上面五条轴下钻。Deep Agents、Workers 限额、R2、Neon、PostgreSQL SELECT、Render Free、Vercel 函数限额、Oracle Free Tier、Resend、TanStack Query 轮询是读过正文的。Next.js 只在总图出现名字。通配域名的橙云代理页没有打开。

产物目录：`.steward/explore/out/v1-publish-live-stack/`。本跑没有改应用代码。
