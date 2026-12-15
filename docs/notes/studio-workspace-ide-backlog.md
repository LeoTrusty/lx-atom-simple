# 专业版工程工作区 · 未做与路线图

**文件:** `docs/notes/studio-workspace-ide-backlog.md`  
**status:** `notes`（unmanaged，非协议面 / 非正式 slice）  
**性质:** **未做清单 + 路线图**（非已验收能力；对照见 [`framework-validation-and-product-tradeoffs.md`](./framework-validation-and-product-tradeoffs.md) §1.2 / §4 P3）  
**工作名 / 候选 slice-id:** `studio-workspace-ide`（或后续 `vN-module-workspace`）  
**依据:** `.steward/explore/out/studio-workspace-ide/` · deepseek-harness 对照 · 本机 Studio `/p/:projectId`  
**结构参照:** `prd/slices/2026/v2-visitor-submit` · `prd/slices/2026/v3-trust-floor`（能力清单 / 空错拒 / 具名不做 / 实现顺序）

**what/why：** 把工作台从「Chat + 静态预览 + 单页只读源码」升到 **Session 绑定的模块工程工作区**：模板拷贝 → agent 在拷贝树上改码 → 编译/构建 → **最终 HTML/静态产物落 CDN 或 OSS 对象存储** → 可预览/可发布；客户端能看目录树与多文件。  
**相对现状：** 今日仍是静态多页 HTML + 经 API 读 blob 的 preview iframe；「源码」只拉 `index.html`，无工程树。对象存储层（S3 兼容 / `file:` stub）已有，**边缘 CDN / 公网 OSS 直出**仍按 v1「配置级 / 后补」未收口。  
**不测：** 本笔记不绑定新的主价值假设；先把能力边界与未做项写清，便于以后升格正式 slice。

**借鉴（非 Adopt）：** harness 的 `workspaceFiles` · FileTree · Document Preview · Browser(loopback) · Client↔Host Remote/WS。

---

## 相对 v1 / v2 / v3 的位置

| 切片 | 关系 |
|------|------|
| `v1-publish-live` | **依赖已上**：生成/预览/发布指针继续存在；本主题扩展「工程内编程与文件面」，不重做 Gate/Publish |
| `v2-visitor-submit` | **正交**：Inbox/提交不依赖工程树；可并行规划 |
| `v3-trust-floor` | **正交可部分并行**：密钥/额度/点选不替代本主题；若工程内出现密钥文件，须服从 v3 护栏 |

---

## 现状（已做 · 基线）

| 项 | 现状 |
|----|------|
| Studio 壳 | Chat + Preview 分栏；会话栏；design skill |
| Agent 写站 | `FilesystemBackend(taskRoot)` + 静态多页 HTML 政策（政策文案含 images，**无图片管线**） |
| 站点图片 | **未规划**：无「用户消息里的图 URL 入库/引用」；无搜图/素材工具；生成站常靠 CSS/占位或外链 CDN，不可控 |
| 预览 | revision → API `/hosting/preview/:rev/` 读 blob → iframe（非 CDN 子域直出） |
| 产物存储 | `BlobService`：S3/R2 兼容或本地 `file:`；前缀约定 `sites/{projectId}/rev/{revisionId}/` |
| CDN / OSS 公网 | v1 设计有 Pull CDN（B9）；代码侧多为 origin 读 blob，**未做成边缘/OSS 公网文件服务闭环** |
| 「源码」 | 只读拉预览 HTML（单页），无目录、无多文件、无高亮树 |
| 模板 | `packages/agent` 主要为 design skills；`frontend/preview` 为 Vite 静态站种子 |

---

## 本期若开切片 · 能力清单（只这些）

> 下表 = **尚未实现**、建议一期收口的能力。ID 为工作编号，升格 slice 时可改写。

| ID | 能力 | 用户可观察 | 备注 |
|----|------|------------|------|
| C-ws-scaffold | 模板拷贝为会话/任务工作区 | 新会话或首次构建时有可浏览的工程目录（非空白虚拟站） | 种子优先 Vite（`frontend/preview`）；Next 另开项 |
| C-ws-tree | 工作台文件树 | 详情页可见工程目录，可展开/折叠 | 对标 harness FileTree + list API |
| C-ws-fileview | 多文件查看 | 点文件看内容（至少文本/代码高亮；HTML 可预览） | 对标 Document Preview；默认**只读** |
| C-ws-agent-root | Agent 根 = 拷贝树 | 每次用户输入在**同一棵拷贝工程**上改码，而不是每次从零写静态站 | 改 `SYSTEM_POLICY` / taskRoot 生命周期 |
| C-ws-build-preview | 编译后预览 | 构建成功后预览面板更新 | 首期：**构建产物 → 对象存储**，预览读该 revision；少引入端口映射 |
| C-ws-cdn-oss | 最终 HTML 进 CDN/OSS | 生成/构建完成的 **HTML + 静态资源** 写入 OSS（或 S3 兼容）；预览/live 经 **CDN 或 OSS 公网文件服务** 打开，而不是长期只靠 App origin 代理 | 继承 v1 B2/B5/B9：不可变 revision 前缀；preview≠live 指针；指纹资源长 TTL |
| C-ws-files-api | 文件 list/read（可含 watch） | 树与打开文件有后端依据；agent 改完树可刷新 | REST 加深即可起步；完整 socket Remote 见「具名不做」 |

---

## 尚未规划 · 站点图片（`packages/agent`）

> **还没开能力清单、也没钉实现顺序。** 仅登记缺口与两条候选路径，避免和工程工作区混成「假装已规划」。升格时建议独立子能力或挂 agent design，勿默认塞进 C-ws-* 一期。

| 缺口 | 说明 |
|------|------|
| 生成代码无图片能力 | Agent 不能稳定产出站内可用图：无拉取、无校验、无落盘到 task/OSS、无失败回退策略 |
| 路径 A · 用户给 URL | 用户在需求/消息里粘贴图片 URL → 宿主校验 → 写入工作区或 revision 资产 → HTML 用站内路径（或白名单外链） |
| 路径 B · 找能力 | 另接搜图/素材/生成图能力（第三方 API 或平台库存）→ agent 或宿主选图 → 同样落盘再引用 |

**与 CDN/OSS 的衔接（规划时应写清）：** 无论 A/B，最终进预览/live 的图应进 **同一 revision 对象前缀**（或独立 assets 前缀），避免 live 依赖临时外链失效。

**暂不选：** A 与 B 可并存（先 A 后 B），但 **本期未选型、未排期、未定空错拒**。

---

## 旅程空 / 错 / 拒

| 旅程 | Empty | Error | Deny |
|------|-------|-------|------|
| 打开工程树 | 尚无拷贝：引导「先生成/选模板」，不假装已有仓库 | list 失败可重试；不展示伪造目录 | 非成员 / 只读角色不可写 |
| 打开文件 | 未选文件：空态说明 | 过大/非文本：说明并给下载或跳过 | 路径越出工作区根：拒 |
| 用户发需求 → agent 改码 | 无工作区：先 scaffold 再跑 | 构建失败：预览保持上一成功版 + 可见日志摘要 | 禁 shell/删库类工具（沿用现 agent 排除集，直至政策重开） |
| 预览 | 无 revision / 未构建：诚实空态 | 构建中：进行中，不假成功 | 未发布 ≠ live；沿用 v1 预览/公网边界 |
| 产物落盘 CDN/OSS | 存储未配：构建失败可理解，不假装已上 CDN | 上传失败：预览指针不变；可重试 | 非 Worker 内部凭证不可写 blob；Agent **无** publish/OSS 写权 |
| 站点图片（规划后填） | 无图：允许无图站或诚实占位，不假装已嵌入真实素材 | URL 失效/下载失败：保留无图或上次成功图 | 非白名单外链、过大文件、可疑内容：拒；密钥形态 URL 交 v3 |
| 人改源码（若未做可编辑） | — | — | **本期默认不可人工改文件**；改需求走 Chat（与 v3 点选分工） |

---

## 具名不做（本期）

| 功能 | workaround | 重访 |
|------|------------|------|
| 完整 harness Remote/WS mux（「socket 映射工程」整包） | 文件 list/read 先走 REST；任务事件继续 SSE | 树 watch / 大文件流成为主痛 |
| 宿主端口映射 + loopback Browser 预览 | **最终 HTML 进 CDN/OSS**，预览读 revision 对象 | Next SSR / HMR 成为硬需求 |
| 自定义域 / 多区域 CDN 编排 | 单一 bucket + 配置级 Pull CDN；子域后补 | 成交/品牌强依赖自有域时 |
| 把整站 HTML 长期只挂在 App 同源代理当「正式托管」 | 内测可 origin；收口须 OSS/CDN 文件服务 | — |
| WebContainers 浏览器内 Node | 不做 | 无宿机构建配额或要纯前端沙箱时 |
| Monaco 可编辑 IDE / 人机同编冲突 | 只读树 + Chat 改站；可选后期只读高亮控件 | Owner 强需求「手改再让 AI 接」 |
| `packages/agent` 内多框架模板目录（Next/Remix…） | 单一 Vite/静态种子；口述「已有 Next 模板」与仓库不符，需另立项 | 模板族产品化 |
| Git 同步 / 外接 IDE | 不做 | 与总框 Git 触发对齐 |
| 终端多标签 / 任意 shell | agent 仍禁 `execute`（除非新 slice 重开） | 与沙箱/信任面一起开 |
| 替代 v3 密钥库 / 额度 / 点选 | 工程文件里出现密钥形态仍应交 v3 拦截 | — |
| **站点图片能力（用户 URL / 搜图·生素材）** | 现状：CSS/占位或模型自写外链；**未规划前不承诺「站内有图」** | 产品确认路径 A/B 后再开子切片或并入 agent 面 |
| 文生图默认进每个站点 | 不做；成本与版权未评估 | 与路径 B 一并评估 |
| 从 harness 整仓 fork UI | 只借交互模型与 API 切点 | — |

---

## 成功怎么算（若开正式 slice）

- **领先：** Owner 在工作台能展开工程树并打开 ≥2 个源文件；一轮对话后预览相对上一版可区分更新。  
- **托管：** 成功构建的 revision 可在对象存储列出对应 HTML/资源前缀；预览/live URL 指向 **CDN 或 OSS 文件服务**（或经其回源），上传失败则指针不变。  
- **护栏：** 不可读工作区外路径；预览失败不假装成功；未发布内容不进 live；Agent 不能写 live/OSS 发布凭据。  
- **不做主指标：** 文件打开次数、编辑器停留时长。  
- **诊断：** 选用「产物→OSS/CDN」vs「live server」的构建失败率（内测）。

---

## 实现顺序（可拆 PR）

1. **文件 API 最小集**：按 project/session/task 根 `list` + `read`（分页/大小上限）  
2. **Studio UI**：Preview 旁或源码位升级为 **树 + 文件只读查看**（替换单页 HTML dump）  
3. **Scaffold**：创建任务时拷贝种子工程 → 固定 `taskRoot`；agent 政策改为「在该工程内改」  
4. **Build 钩子**：agent 结束后跑约定构建（或收集静态输出）→ **上传 HTML/资源到 OSS（S3 兼容）** → 写 revision 元数据 → 更新 preview 指针  
5. **CDN / OSS 公网读路径**：preview/live 改为经 CDN 或 OSS 公网文件服务（Pull CDN / 桶公开读 / 签名 URL 择一钉死）；App origin 代理仅作内测兜底  
6. （可选增强）文件变更刷新 / watch；语法高亮  
7. （另开）live server · socket Remote · Monaco 可编辑 · 多模板族 · 自定义域  
8. （**另规划**）站点图片：路径 A 用户 URL → 落盘；路径 B 搜图/素材能力；均须接到 OSS revision 资产

---

## 开放问题（升格 slice 前）

| 问题 | Blocking? | 临时假设 |
|------|-----------|----------|
| 工作区粒度为 project 级持久树，还是 per-task 拷贝？ | 是 | 先 **per-task/session 拷贝**，与「每次需求在对应拷贝上编程」一致 |
| 预览坚持对象存储产物，还是一期就上 live port？ | 是（若对外写 HMR/SSR） | 默认 **构建产物 → OSS/CDN**，不上 live port |
| CDN 与 OSS 怎么分工？ | 否 | **OSS/S3 存不可变 revision**；**CDN Pull** 对外；内测可先 origin 回源同一前缀 |
| 人是否可编辑文件？ | 否 | 默认 **只读**；改站走 Chat |
| 模板放 `packages/agent` 还是独立 `packages/scaffolds`？ | 否 | 先独立目录，避免与 design skills 糊在一起 |
| 与 v3 点选谁改 DOM/CSS？ | 否 | 点选改已构建预览；工程树改源文件——边界写进 slice handoff |
| 图片先做用户 URL（A）还是搜图能力（B）？ | **是（若对外承诺「有图」）** | **未选型**；未承诺前允许无图/占位 |
| 图是外链白名单还是必须镜像进 OSS？ | 是（若上 A/B） | 倾向 **镜像进 revision 资产**，与 CDN/OSS 一致 |
| 搜图/文生图用哪家、版权与密钥谁出？ | 是（若上 B） | 未定；密钥走 v3，不进 Chat |

---

## 证据与索引

| 路径 | 用途 |
|------|------|
| `.steward/explore/out/studio-workspace-ide/landscape-brief.md` | 需求转述与发散轴 |
| `.steward/explore/out/studio-workspace-ide/candidate-map.md` | harness / WebContainer / Monaco 候选 |
| `packages/agent/src/policy/system.ts` | 现行静态站政策（提及 images，无 URL/搜图管线） |
| `frontend/app/src/features/studio-preview/studio-preview.tsx` | 现行网页/源码 Tab |
| `frontend/preview/` | 最接近的模块工程种子 |
| `backend/src/infra/blob/` · hosting 模块 | 现行对象存储与 preview/live 读路径 |
| `prd/slices/2026/v1-publish-live/design/backend.md` B2/B5/B9 | PG+对象存储、preview≠live、Pull CDN |
| `/Volumes/WD_BLACK/优秀agent源码/deepseek-harness` | 文件面 / Browser / connection 参照 |

**仍非协议面：** 本文不进 `docs/MAP.md` beachhead；升格正式产品切片时迁入 `prd/slices/2026/<id>/` 并另开 design/handoff。
