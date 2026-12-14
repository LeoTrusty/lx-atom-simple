# analytics/events.md — 埋点事件字典

业务事件稳定定义。SDK / `request_id` / trace → 工程 C。

**标签禁区（全事件）：** 禁止属性带 raw 完整 URL、email、brief 全文、魔法链 token、cookie。

| 事件名 | 触发时机 | 关键属性 | 所属漏斗 / 备注 |
|--------|----------|----------|-----------------|
| `marketing_hero_submit` | 品牌首页 Hero **非空**提交 | `len`（字符长度桶即可） | H-M1 · `funnels.md` 营销进门；已有 CustomEvent |
| `marketing_arrive_home` | 访客到达 Studio `/p/{projectId}`（同会话从营销进入的近似；事件名历史遗留，非 `/home`） | — | H-M1 outcome 近似；已有 CustomEvent |
| `generate_submitted` | 用户提交生成且通过前端校验、请求发出 | `project_id` 可哈希；勿带 brief | H1 · 生成→预览 |
| `generate_preview_ready` | 首次（或本次）预览对用户可点击就绪 | `task_kind=generate` | H1 |
| `iterate_visible_change` | 迭代完成后预览相对改前可区分 | `task_kind=iterate` | H1 有效迭代 |
| `publish_gate_confirmed` | Owner 在人闸确认发布/更新/取消公开 | `intent`: publish\|update\|unpublish | H1 · 发布 |
| `publish_succeeded` | 发布作业成功；公网语义已更新 | `intent` | H1 |
| `publish_failed` | 发布作业失败；公网保持旧语义 | `intent`；错误类业务码即可 | H1 护栏 |
| （规划）`visitor_submit_saved` | 访客提交写入对应 Inbox 成功 | `env`: test\|prod；勿带正文 PII | H2 · v2 |
| （规划）`secret_paste_blocked` | Chat 粘贴疑似密钥被拦截 | — | H4 · v3 |
| （规划）`credits_deny_build` | 因额度不足拒绝新构建 | — | v3 |

未接线的旅程事件仍属字典真源；切片决定「本期是否实现采集」，不得另起同义事件名。
