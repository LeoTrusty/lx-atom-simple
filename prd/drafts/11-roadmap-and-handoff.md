# 11 路线图与设计 Handoff

**status:** `draft`  
**Skills composed:** `cn-product-roadmap-evolution` · `cn-product-handoff` · `cn-product-design`

---

## 路线图 `cn-product-roadmap-evolution`

一律从 `01` OOS triple 晋升，禁止日历空话。

| Item | Blocked on | Promotion trigger | 链接 |
|------|------------|-------------------|------|
| 自定义域名 | 能力 + 证书流程 | 付费意向用户因「必须用自己的域名才肯发布」≥5 | H1 已通过才考虑 |
| Git 导出 / GitHub 同步 | 锁进抱怨证据 | 技术用户流失访谈点名 lock-in 达团队预定计数 | 不自动因「对标有」而做 |
| 外接 BaaS（如 Supabase） | C4 一种托管是否不够 | 因「必须用已有库」丢失 beachhead 成交 ≥5 | 仍保持与托管后端互斥 |
| 登录切片加深 | H2 形态 | 已发布用户要「访客回访看自己的记录」多于新提交 | 替换表单深度而非两套都深 |
| Stripe / 收款 | 合规与 H2 | 用户为收款改用别的建站器可数 | 密钥与人闸规则继承 `08` |
| SEO Agent / 内容站群 | 获客证据 | H1 过且未提示「不会获客」访谈 ≥10/月 | 不得进第一刀 |
| Ads Agent | 同上 + 广告账户授权风险 | SEO 之后仍不够 | 伤害类单独评估 |
| Race Mode | 成本与失败率 | 单路径放弃率超警戒且用户接受更高额度 | 同时一任务规则要重画 |
| 模板 / Discover | 冷启动 | 空 Home 启动率低且主因「不会写 brief」 | 先试行业填空 |
| 私密预览链接 | 公开默认 | 客户预览但不公开阻挡发布 | 改 `07` 公开默认 |
| 原生 App | 反画像 | 独立移动立项，不在本 Web 切片膨胀 | — |
| 验证码 / 滥用 | S5.5 | 可观察垃圾提交 | `06` |
| 八角色全编制 | TTFV | 三角色下 TTFV 已达标且角色缺失被点名 | `03` |

**阶段叙事（非日期）：**

1. **v1-publish-live（当前第一期）：** C1–C3，测 H1。  
2. **v2-visitor-submit：** C4 Inbox，测 H2；依赖 v1；H1 证伪则不开。  
3. **v3-trust-floor：** 密钥 / 额度 / 点选；依赖 v1，可与 v2 并行。  
4. **仅当 H1 成立：** 域名 / 导出 / 登录加深（尚不建 slice）。  
5. **仅当 H1+H2 成立：** 收款与增长 Agent（尚不建 slice）。  
6. **Guardrail 破了：** 增长项让路给密钥、Preview/Live、失败可见。

---

## Handoff `cn-product-handoff`

### Target pack(s)

| Pack | 消费什么 |
|------|----------|
| `cn-frontend-design` | Home/项目/Chat/预览/Inbox 的人机表面；空/错/拒；Preview vs Live 状态 |
| `cn-backend-design` | 一种托管后端、提交落库、生产空库、发布版本、密钥存放（how 在 pack 内） |
| `cn-agent-design` | 三角色、单主任务、人闸点、停止与恢复点=最后落定预览 |
| `cn-delivery-design` | 预览构建 vs 生产晋升的**产品语义**对应的交付；非本文件写 YAML |

**Altitude：** 此处只锁 what/why。路由树、BFF、QPS、模型网关、CI 不得反写进 PRD。

### Locked product decisions

复制自 `01`，设计 Clarify **不得改写为「做个 AI 平台」**：

- **问题句：** 见 `01`。
- **MVP：** C1 生成可预览多页站；C2 对话（+ 有限点选）迭代；C3 Publish/Update；C4 提交落库薄切片。
- **OOS：** Race、八角色增长、自定义域、Git 导出、双后端、Stripe、主题市场、原生 App、视频游戏、SSO、站群 SEO、实时协同 — 各带 workaround 与触发，见 `01`。
- **旅程 J1–J4** 均含空/错/拒。
- **指标：** 7 日合格发布率为舵；TTFV、有效迭代、外访为领先；Preview/Live 混淆、密钥暴露、不可解释失败为护栏。
- **H1** 为主赌注；证据 rung = 无。
- **Gherkin：** `10` US-1…US-8。
- **密钥：** 不进 Chat；写外确认；禁止静默用 Test 凭证收生产访客数据。
- **欠费：** 停新构建，不停已上线（宽限期初值待测）。
- **点选：** 文案/颜色/字号；做不到即时则改承诺不装即时。

### Optional flow-id

| flow-id | 旅程 |
|---------|------|
| `flow-generate-preview` | J1 |
| `flow-iterate-preview` | J2 |
| `flow-publish-live` | J3 |
| `flow-visitor-submit` | J4 |

### Open questions

| 问题 | Owner | Blocking? | 可能改哪条锁定 | 已批准的临时假设 |
|------|-------|-----------|----------------|------------------|
| 登录方式仅魔法链还是密码 | 产品 | 否 | `09` | 一种即可，设计选成本低的 |
| 防滥用验证码 | 产品 | 否（功能）/ 滥用后是 | `06` C4 | MVP 不做 |
| 点选是否必须无 Agent 即时 | 产品 + 前端 | **是**（若承诺即时） | `05` | 未批准「假装即时」；做不到则改 PRD 再实现 |
| 额度警告阈 | 产品 | 否 | `03` `09` | 初值待测，先做耗尽 Deny |
| 免费是否多工作区 | 产品 | 否 | `02` `09` | 默认一工作区够 H1 |
| 违禁类别细则 | 法务/产品 | 部分 | `09` | 明显违法与钓鱼必须 Deny；灰区记录升级 |
| 生产 Inbox 谁算「非创建者提交」 | 数据 | 否 | H2 指标 | 排除创建者同浏览器会话为「真实」的代理，细则交观测 |

无 Owner 的边界不得标成已锁。

### Non-goals for design（沉默 ≠ 非目标）

设计 pack **禁止**为了「更像 Atoms」自行加入：Race、Ads、SEO 站群、App 类型、双后端、组件市场、自动上线、Chat 里收密钥、Discover 社区、游戏视频。

禁止在 Clarify 把问题句改成「我们要做多 Agent 操作系统」。

### Hypothesis under test

**H1** — beachhead 7 日内发布且外发。Falsifier：前 20 个成功生成账号 &lt;20% 发布。证据：行为，不是点赞。

### 设计 Clarify 禁令

- 不得用技术栈可行性否定已锁 OOS 以外的 floor（数据不丢、密钥不进客户端私密值、金额/发布以服务端为准）。
- 实现切片可以只做本期 how，但 **OOS 表必须继续出现在产品合同里**。

---

## Decision delta

| Decision | Prior | New | Trigger evidence | Action |
|----------|-------|-----|------------------|--------|
| 文档状态 | （无 settled） | `draft` greenfield | 工作区空、无先验 | add |
| 第一期范围 | 草稿 MVP = C1–C4 | 实现第一期 = v1 = C1–C3 | 用户确认只做到 v1 | change |
| v2/v3 切片 | 仅口头分期 | `v2-visitor-submit` + `v3-trust-floor` | 用户要求同样拆 slices | add |

---

## 全局 Stress / Pivot / Weakest（handoff 重复强调）

完整表见 `01`。Handoff 最弱点击中：

**Weakest：** 对标文档极宽，本产品极窄；下游设计若按 help.atoms.dev 功能目录实现，H1 不可证伪。以本目录 `01`+`10`+本文件为准，对标只作证据与启发。

## Skills composed（本批全套）

`cn-product-design` · `cn-product-problem-framing` · `cn-product-hypothesis-register` · `cn-product-outcome-metrics` · `cn-product-journey-priority` · `cn-product-mvp-cut` · `cn-product-example-mapping` · `cn-product-gherkin` · `cn-product-handoff` · `cn-product-roadmap-evolution` · `cn-product-framing-diagram`
