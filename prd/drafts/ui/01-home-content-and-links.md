# 首页内容与跳转链路（对标实读）

**状态：** `draft`（替代原 About 测试稿；About 见 [`02-about-content-and-links.md`](./02-about-content-and-links.md)）  
**对标 URL：** https://atoms.dev/zh  
**页面标题：** Atoms：用 AI 构建网站与应用，无需编码  
**实读日期：** 2026-12-14  
**用途：** 自建官网**首页**的信息架构与跳转；文案/皮肤/版权另议。

---

## 1. 首页大致内容（自上而下）

| # | 区块 | 可见内容 | 交互 / 跳转 |
|---|------|----------|-------------|
| 1 | 全局头 | Logo · 主导航 · 登录/注册 | 见 §2 |
| 2 | 新品条 | 「Atoms 新模型 / GPT 6.3 Astra」+ 八 Agent 头像条 | 展示向 |
| 3 | Hero | H1「把想法变成可销售的产品」；副文：AI 员工验证创意、构建、获客；中央输入框「创建」 | **保留输入框**；提交 → 现仓 `frontend/app` **`/` 创作页**（带 brief）；**无过渡页**；头栏登录另达 |
| 4 | 能构建什么 | H2「Atoms 能构建什么？」 | 预览卡（button）：SaaS 落地页 / 独立品牌与批发 / 电影工作室网站 / 热门推荐平台 / 创意视频 / 射击游戏 |
| 5 | 信任墙 | H2「为什么大家信任 Atoms？」 | 「探索Atoms」；全球 170+；课程卡→YouTube；1,000,000+ 构建者；论文列表；GitHub Star；PH #1；公司 Logo 墙 |
| 6 | AI 团队 | H2「你的 AI 团队…」；八角色卡：Iris / Bob / Adrian / Emma / Mike / Sarah / Alex / David | 「立即尝试」→ `/zh/login` |
| 7 | 价值主张五条 | H2「调研、设计、编程、增长，尽在一处」；子条：几分钟上线 / 真实应用 / 商业工具包 / 付费客户 / 完整所有权 | 「免费试用」 |
| 8 | 能力矩阵 | H2「你所需的一切 构建、发布与变现…」 | 卡片+「立即尝试」：可视化编辑器 · Atoms云 · 竞赛模式 · 即时 AI 集成 · SEO 智能体 · 广告专家 · 更多（深度研究/主题） |
| 9 | 成功故事 | H2「遍及世界的成功故事」；证言（如 Sal / US） | 「开启你的成功故事」 |
| 10 | 定价 | H2「定价」；月/年切换；档：Free / Pro / Max / Enterprise | Free「开始」；Pro/Max「开始」；Enterprise「提交请求」；「查看更多模型」→ `router.atoms.dev` |
| 11 | FAQ | H2「常见问题」；折叠题（见 §4） | 手风琴展开 |
| 12 | 底栏转化 | 再呼「把想法变成可销售的产品」+ 需求框；侧栏「从模板开始」 | 「开始」；模板解锁文案 |
| 13 | Footer | 产品 / 资源 / 公司 / 社区 + 语言 | 见 §3 |

---

## 2. 全局主导航（与全站共用）

| 项 | 类型 | 去向 |
|----|------|------|
| Logo | 链 | `/zh/` |
| 模板 | 链 | `/zh/templates` |
| 产品 | 折叠 | `/zh/models` · `/zh/tools` · `/zh/ai-agents` · 发布帮助 · 连接器帮助 · `router.atoms.dev` |
| 解决方案 | 折叠 | `/zh/solutions/{for-work,small-business,founders,product-managers,designers,marketers,sales,ops,people}` |
| 提示词 | 折叠 | usecases（游戏/幻灯片/建站/视频）· `/zh/usecases` · `/zh/prompts/seedance-2.5` · `seedance-2.0` |
| 资源 | 折叠 | `/zh/discover` · Discord · `/zh/explorer` · `/blog` · 帮助中心 · Changelog · 专题博文 |
| 定价 | 链 | `/zh/pricing` |
| 登录 | 链 | `/zh/login?redirect=/zh` |
| 注册 | 链 | `/zh/register?redirect=/zh` |

菜单无可见文案的项按 **URL path** 记，避免臆造标签。

---

## 3. Footer 跳转

| 组 | 链 |
|----|-----|
| 产品 | 定价 · AI Agents · 模型 · 帮助中心 |
| 资源 | Atoms Router · 模板 · 发现 · 用例 · 比较 `/zh/comparison` · 博客 · GitHub |
| 公司 | 关于我们 `/zh/about` · 加入我们 `/zh/join` · MetaGPT · OpenManus · Foundation Agents · 隐私 · 条款 |
| 社区 | 探索者计划 · X · LinkedIn · Discord · Reddit |
| 其它 | 语言 combobox（中文等） |

---

## 4. FAQ 题干（折叠，未展开正文）

1. 什么是 Atoms？  
2. 我可以用 Atoms 构建什么？  
3. 使用 Atoms 是否需要编程或技术技能？  
4. Atoms 应用或网站如何部署？  
5. 积分体系如何运作，定价是否透明？  
6. Atoms 如何帮助我获得付费客户？  
7. 我是否拥有使用 Atoms 构建的内容？  
8. Atoms 可以与我已经使用的工具集成吗？  
9. Atoms 是否支持我的母语？  

---

## 5. 页内主跳转链路（要点）

```text
头栏 [模板] ──→ /zh/templates
头栏 [定价] ──→ /zh/pricing
头栏 [登录]/[注册] ──→ /zh/login|register?redirect=/zh

Hero 输入框 / [创建] ──→ 本品：现 `frontend/app` `/`（创作页）+ 带 brief（对标站原为注册流，自建不照搬）
其它 [免费试用]|[立即尝试] ──→ 可同跳 `/` 或登录；本期以 Hero 提交为准

信任墙 课程卡 ──→ youtube.com/watch?v=es7cLQBc7ns
论文 ×N ──→ scholar.google.com
GitHub Star ──→ github.com/FoundationAgents
[查看更多模型] ──→ router.atoms.dev

作品预览卡 ×6 ──→ 页内预览（button），非独立 SEO path
底栏 [从模板开始] ──→ 模板/注册激励流（button）
Footer [关于我们] ──→ /zh/about
```

---

## 6. 自建首页建议裁剪（草稿，非 Adopt）

若目标是「可聊的品牌首页 + 进现有 v1 Studio」：

| 保留 | 可后置 / 省略 |
|------|----------------|
| Hero（一句话 + 输入/CTA → Studio） | 完整八 Agent 人设墙 |
| 能构建什么（3–6 预览或列表 API） | Enterprise 询价流 |
| 轻量信任（数字或 Logo，择一） | 论文 Scholar 外链墙 |
| 3–5 条价值主张 | 成功故事轮播可后置 |
| 定价可链到独立页或一截简化表 | 与对标逐字同档位 |
| FAQ 精简 4–5 问 | 全量 9 问 |
| Footer：关于 · 发现/模板 · 登录 | 全站 mega-menu 一次性铺齐 |

列表数据（发现/模板）接对方接口前须验证契约。

---

## 7. 证据来源

- webbridge session `official-site-home-ia`：ARIA 全文 + `evaluate` 抽链  
- 定价数字/折扣为对标页当日所见，自建勿当承诺价  
