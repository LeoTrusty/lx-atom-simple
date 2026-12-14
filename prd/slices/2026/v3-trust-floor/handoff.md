# Handoff — v3-trust-floor

**Target packs：** `cn-frontend-design`（额度、点选、密钥 UI）· `cn-backend-design`（密钥存放、额度账、禁止值进日志）· `cn-agent-design`（`#` 引用、拦截后引导）

继承 v1；若 v2 已上则继承 C4。本切片不加 J4 新规则。

## Locked

| 项 | 内容 |
|----|------|
| 密钥 | 不进 Chat、不进访客侧私密源码；仅 Owner 加密钥 |
| 粘贴 | 长 token / 典型密钥形态拒绝当普通消息 |
| 额度 | 可见剩余；耗尽停 **新构建**；不停已上线（宽限期初值待测） |
| 点选 | 只文案/颜色/字号；构建完成后；只读不可 |
| 即时 | **未批准假装即时**；做不到则改产品承诺 |
| Feature | `rules/features.md` US-7、US-9、US-credits |
| 主假设 | 无新 desirability 主赌注；H4 伤害一票否决 |

## 开放问题

| 问题 | Owner | Blocking? | 临时假设 |
|------|-------|-----------|----------|
| 点选是否无 Agent 即时 | 产品+前端 | **是（若对外写即时）** | 默认不写即时 |
| 额度警告阈 | 产品 | 否 | 先做耗尽 Deny |
| 本期是否做发信密钥 | 产品 | 否 | 默认不做发信，Vault 仍做以免 v2 之后贴密钥 |
| 宽限期多长 | 产品 | 否 | 初值待测，先「不停已上线」 |

## Non-goals

禁止本期做：连接器市场、Stripe、GitHub 同步、Race、自定义域、SSO、把密钥标成 Public 当安全保证。

## flow-id

| id | 旅程 |
|----|------|
| `flow-secrets-vault` | 存/引用密钥 |
| `flow-credits-deny` | 额度耗尽 |
| `flow-visual-tweak` | 点选微调 |
