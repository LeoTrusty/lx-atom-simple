# pages/pages.md — 页面跳转全链路

入口 → 下一跳。SEO 见 `seo/meta.md`。生成站 live/preview 由托管提供，**不是** App 路由树节点，但须登记可达关系。

> 现状锚：创作入口为 **`/home`**（非 `/`）。`/` 为品牌营销首页（v4）。

| 页/屏 | 路径或名 | 从哪进入 | 可去往 | 备注 |
|-------|----------|----------|--------|------|
| 品牌首页 | `/` | 外链 / Logo / 登录后回落 | `/home`（Hero 带 brief）、`/about`、`/login` | MarketingLayout；Hero **不**直接调生成 API |
| 关于我们 | `/about` | 顶栏 / 页脚 | `/`、`/home` | 薄内容；无 CMS |
| 工作台 Home | `/home` | 营销 CTA、壳导航、生成前入口 | `/p/{projectId}`（生成成功或点项目）、`/login`（未登录点生成） | AppShell；中央 brief；列表属本工作区 |
| 登录 | `/login` | 顶栏、工作台需登录时 | 消费 `?token=` 后 `replace` 至 `/`；返回 `/` | 魔法链；无密码页 |
| Studio | `/p/{projectId}` | Home 列表 / 生成成功 | 壳 → `/`、`/home`；人闸：`?gate=publish\|update\|unpublish` | Chat + Preview；Deep Link 可带 gate |
| 预览托管 | `hosting/preview/{revisionId}` | Studio 预览 iframe / 内部分享 | 站内多页 path | **须标明预览**；非 App 路由；勿当 live |
| 公网 live | `hosting/live/{liveSlug}` | 复制公网 URL、外发 | 站内多页 path | 匿名可读；仅 `liveStatus=public` |
| （规划）密钥库 | `/settings/secrets` | Studio / 设置入口 | 回 Studio | **v3**；当前无 App 路由 |
| （规划）点选模式 | Studio `design=1` | Owner/Editor 开 Design | 回普通预览 | **v3**；复杂改动「加入对话」 |

## 明确不做的页（勿登记假入口）

模板市场、定价站、Discover、多工作区切换器、访客 Inbox UI（v2 前）、连接器 OAuth 目录——顶栏/页脚不得出现死链或假成功入口。
