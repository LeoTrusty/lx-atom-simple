# Handoff — v1-publish-live

**Target packs：** `cn-frontend-design` · `cn-agent-design` · `cn-delivery-design`  
`cn-backend-design` 本期只服务：**账号/项目、站点产物、预览构建、生产晋升**。不做提交 Inbox、不做密钥库。

## Locked

| 项 | 内容 |
|----|------|
| 问题 | 当周要把能口述的业务变成可预览、可改、可公开打开的多页站（无全栈数据要求） |
| 本期能力 | C1 生成 · C2 对话迭代 · C3 Publish/Update |
| 旅程 | J1–J3 含空错拒；J4 本期 N/A |
| 人闸 | 发布、更新、取消公开必须 Owner 确认；超时未批 = 不执行 |
| Preview ≠ Live | 预览最新不是公网最新；失败保持上一可用生产版 |
| Agent | 单主任务；实现者为主；无 Race |
| 站点 | 仅 Web；公开平台子域 |
| Feature | `rules/features.md` US-1,2,3,4,6,8 |
| 主假设 | H1（发布+外发）。本期 **不测** H2 |

## 开放问题（本期）

| 问题 | Owner | Blocking? | 临时假设 |
|------|-------|-----------|----------|
| 登录魔法链还是密码 | 产品 | 否 | 一种，选快的 |
| 内测是否显示额度数字 | 产品 | 否 | 失败文案即可，不做账单 |
| 点选编辑 | — | — | **本期锁定不做**，问题关闭 |
| 表单是否渲染 | 产品 | 否 | 可渲染；提交必须「未保存」 |

## Non-goals（沉默不算）

禁止本期做：C4、密钥 Vault、连接器 OAuth、自定义域、Git、Stripe、Race、SEO/Ads、模板社区、App 类型、自动上线、Chat 收密钥当功能。

设计不得把问题改写成「AI 操作系统」。

## flow-id

| id | 旅程 |
|----|------|
| `flow-generate-preview` | J1 |
| `flow-iterate-preview` | J2 |
| `flow-publish-live` | J3 |

无 `flow-visitor-submit`。
