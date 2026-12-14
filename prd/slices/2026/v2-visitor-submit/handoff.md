# Handoff — v2-visitor-submit

**Target packs：** `cn-backend-design`（主）· `cn-frontend-design`（Inbox / 表单空错拒）· `cn-agent-design`（按 brief 接上保存，不擅自上线）· `cn-delivery-design`（预览库 vs 生产库晋升）

v1 锁定项全部继承。本文件只加 C4。

## Locked

| 项 | 内容 |
|----|------|
| 问题 | 访客留下的意向还在，站点才不是宣传画 |
| 本期能力 | C4 提交落库；一种托管；生产空库 |
| 旅程 | J4 含空错拒；J1–J3 不重开需求 |
| Preview ≠ Live | 测试提交 ≠ 生产提交 |
| 人闸 | 启用保存、把保存能力 Update 到公网，走 v1 发布人闸 |
| Feature | `rules/features.md` US-5；S5.5 不做验证码 |
| 主假设 | **H2**。H1 仍观测但不在本切片实现范围内重做 |
| Inbox 权限 | 仅 Owner |

## 开放问题

| 问题 | Owner | Blocking? | 临时假设 |
|------|-------|-----------|----------|
| 「非创建者提交」如何排除自己测生产 | 数据 | 否 | 先记；指标细则可后定 |
| 表单字段默认集 | 产品 | 否 | 跟 brief；敏感证件号拒 |
| 后端配额数字 | 产品 | 否 | 初值待测；满则 Deny 可见 |

## Non-goals

禁止本期做：密钥 Vault、邮件发信、OAuth、Stripe、访客登录、验证码、自定义域、把测试数据一键同步生产。

## flow-id

| id | 旅程 |
|----|------|
| `flow-visitor-submit` | J4 |

v1 的 `flow-generate-preview` / `iterate` / `publish-live` 仍有效，本切片不改其 Then。
