# 关于页内容与跳转链路（对标实读 · 备查）

**状态：** `draft`（非主稿；主稿见 [`01-home-content-and-links.md`](./01-home-content-and-links.md)）  
**对标 URL：** https://atoms.dev/zh/about（标题：关于 Atoms）  
**实读日期：** 2026-12-14  
**用途：** Footer「关于我们」落地；信息架构备查。文案/皮肤/版权另议。

主导航 / Footer 与首页共用，以 `01` 为准；下表仅 About 页身。

---

## 1. About 页大致内容（自上而下）

| # | 区块 | 可见内容 | 交互 |
|---|------|----------|------|
| 0 | 顶栏促销 | 「Wait… Atoms built this game?」 | Play now；可关闭 |
| 1 | 全局头 | Logo · 主导航 · 登录/注册 | 见 §2 |
| 2 | Hero | H1「Atoms 将创意变成产品」；副文：想法→调研/构建/上线/增长 | CTA：「了解 Atoms 如何工作」「开始使用」 |
| 3 | 产品简介 | H2「Atoms」+ 平台说明；可播视频 | 「开始使用」；播放 |
| 4 | 作品横滑 | H2「看看创始人们在构建什么」 | 「立即尝试」；预览卡片：SaaS 落地页 / 独立品牌与批发 / 电影工作室网站 / 热门推荐平台 / 创意视频 / 射击游戏 |
| 5 | 社会证明 | H2「越来越多的社区成员…」；数字卡：1,000,000+ 构建者 / 170+ 国家 / #1 PH；Logo 墙 | 数字有计数动画 |
| 6 | 历程 | 「我们的历程」；三阶段：MetaGPT → MGX → Atoms | MetaGPT/MGX「了解更多」；Atoms「立即试用」 |
| 7 | 研究与认可 | GitHub Star 卡；约 30 篇论文列表；Open100；2026 科技先锋 | 外链论文/奖项 |
| 8 | 团队与新闻 | 团队一句话；新闻卡列表（媒体 · 类型 · 日期） | 「加入社区」；每条新闻外链 |
| 9 | 底栏转化 | 「把想法变成可销售的产品」+ 需求输入框 | 「开始」 |
| 10 | Footer | 产品 / 资源 / 公司 / 社区 + 语言切换 | 见 §3 |

---

## 2. 全局主导航（全站共用骨架）

顶栏一级：

| 项 | 类型 | 去向 |
|----|------|------|
| Logo | 链 | `/zh/` 首页 |
| 模板 | 链 | `/zh/templates` |
| 产品 | 折叠菜单 | 见下 |
| 解决方案 | 折叠菜单 | 见下 |
| 提示词 | 折叠菜单 | 见下 |
| 资源 | 折叠菜单 | 见下 |
| 定价 | 链 | `/zh/pricing` |
| 登录 | 链 | `/zh/login?redirect=…` |
| 注册 | 链 | `/zh/register?redirect=…` |

### 2.1 产品（路径实读；菜单文案部分为空，按 URL 归类）

| 路径 / 域名 | 归类（推断） |
|-------------|--------------|
| `/zh/models` | 模型 |
| `/zh/tools` | 工具 |
| `/zh/ai-agents` | AI Agents |
| `help.atoms.dev/.../publish-your-project` | 发布说明 |
| `help.atoms.dev/.../connect-and-use-integrations` | 连接器 |
| `router.atoms.dev/` | Atoms Router |

### 2.2 解决方案

| 路径 |
|------|
| `/zh/solutions/for-work` |
| `/zh/solutions/small-business` |
| `/zh/solutions/founders` |
| `/zh/solutions/product-managers` |
| `/zh/solutions/designers` |
| `/zh/solutions/marketers` |
| `/zh/solutions/sales` |
| `/zh/solutions/ops` |
| `/zh/solutions/people` |

### 2.3 提示词 / 用例

| 路径 |
|------|
| `/zh/usecases/game-maker-ai` |
| `/zh/usecases/ai-presentation-maker` |
| `/zh/usecases/ai-website-builder` |
| `/zh/usecases/ai-video-generator` |
| `/zh/usecases`（索引） |
| `/zh/prompts/seedance-2.5` |
| `/zh/prompts/seedance-2.0` |

### 2.4 资源

| 去向 |
|------|
| `/zh/discover` |
| Discord `discord.gg/NMrp44aahe` |
| `/zh/explorer` |
| `/blog` |
| `help.atoms.dev/zh` |
| Changelog（帮助中心文章） |
| 专题博文（如 Adrian AI Ads Agent） |

---

## 3. Footer 跳转

| 组 | 链 |
|----|-----|
| 产品 | 定价 · AI Agents · 模型 · 帮助中心 |
| 资源 | Atoms Router · 模板 · 发现 · 用例 · 比较 `/zh/comparison` · 博客 · GitHub |
| 公司 | 关于我们 `/zh/about` · 加入我们 `/zh/join` · MetaGPT · OpenManus · Foundation Agents · 隐私 · 条款 |
| 社区 | 探索者计划 `/zh/explorer` · X · LinkedIn · Discord ·（另见 Reddit） |
| 其它 | 语言 combobox（中文等） |

---

## 4. About 页内跳转链路（要点）

```text
[促销 Play now] ──→ 游戏/演示（页内按钮，非普通站内 path）

[了解 Atoms 如何工作] ──→ 页内滚动或产品说明（按钮；非独立 path）
[开始使用] / [立即试用] / [立即尝试] / 底栏 [开始]
        ──→ 典型进注册/创作流（按钮；与「免费试用」同类）

历程 MetaGPT [了解更多] ──→ github.com/FoundationAgents/MetaGPT
历程 MGX [了解更多]     ──→ /zh/mgx-is-now-atoms
历程 Atoms [立即试用]   ──→ 创作/注册流（按钮）

GitHub Star 卡 ──→ github.com/FoundationAgents
论文条目 ×N ──→ scholar.google.com（各 citation）
Open100 ──→ docs.deepwisdom.ai/...
科技先锋 ──→ weforum.org/...
加入社区 / Discord ──→ discord.gg/...
新闻卡 ×6 ──→ 外媒文章（TechRound / Barchart / VKTR / MarkTechPost / Unite.AI / Design News）

作品预览卡 ×6 ──→ 页内预览（button「预览 …」），非独立 SEO path
```

---

## 5. 自建官网时建议裁剪（草稿建议，非 Adopt）

对标全站菜单很大；**若只先做「可聊的品牌站」**，优先保留：

1. **单页 About 等价物**：Hero → 作品/能力展示 → 社会证明 → 历程或差异 → 新闻/研究（可选）→ 底栏 CTA  
2. **全局最少跳转：** 首页 · 关于 · 定价（可后置）· 发现/模板列表（可接对方列表 API）· 登录/注册（进现有 v1 Studio）  
3. **外链：** GitHub / Discord / 帮助 — 按实际有无再挂  

列表墙（发现/模板）依赖公开接口契约；此前 explore 探针显示 Discover 端点不稳定，接数前单独验证。

---

## 6. 证据来源

- webbridge session `official-site-ia-draft`：ARIA + `evaluate` 抽链（About）；首页 headings/CTA 抽检  
- 菜单项无可见文案者以 **URL path** 记，避免臆造标签名  
