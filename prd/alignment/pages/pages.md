# pages/pages.md — 页面跳转全链路

入口 → 下一跳。SEO 见 `seo/meta.md`。生成站 live/preview 由托管提供，**不是** App 路由树节点，但须登记可达关系。

> 现状锚：创作入口为 **`/`**（Hero 选 skill → create+generate → `/p/{projectId}`）。工作台壳入口为 **`/p`**（进最近会话）。无 `/home` 路由。

| 页/屏 | 路径或名 | 从哪进入 | 可去往 | 备注 |
|-------|----------|----------|--------|------|
| 品牌首页 / 创作 | `/` | 外链 / Logo / 登录回落 | `/#create`、`/about`、`/login`、`/p`；已登录提交 → `/p/{projectId}` | MarketingLayout；顶栏：未登录「登录」、已登录头像菜单「退出登录」；Hero **直接**调 create+generate API |
| 关于我们 | `/about` | 顶栏 / 页脚 | `/`、`/p` | 薄内容；无 CMS |
| 工作台入口 | `/p` | 顶栏「工作台」、壳导航、关于页、登录 `?next=/p` | 有会话 → `/p/{id}`；空列表 → `/#create`；未登录 → `/login?next=/p` | 中转页，非列表工作台；AppShell |
| 登录 | `/login` | 顶栏、工作台/生成需登录时 | 消费 `?token=` 后 `replace` 至 `?next=`（默认 `/`）；返回 `/` | 魔法链；无密码页；`next` 仅同站相对路径 |
| Studio | `/p/{projectId}` | `/` Hero 生成成功、`/p` 跳最近、会话切换/新建 | 壳 → `/`、`/p`；人闸：`?gate=publish\|update\|unpublish` | Chat + Preview；Deep Link 可带 gate |
| 预览托管 | `hosting/preview/{revisionId}` | Studio 预览 iframe / 内部分享 | 站内多页 path | **须标明预览**；非 App 路由；勿当 live |
| 公网 live | `hosting/live/{liveSlug}` | 复制公网 URL、外发 | 站内多页 path | 匿名可读；仅 `liveStatus=public` |
| （规划）密钥库 | `/settings/secrets` | Studio / 设置入口 | 回 Studio | **v3**；当前无 App 路由 |
| （规划）点选模式 | Studio `design=1` | Owner/Editor 开 Design | 回普通预览 | **v3**；复杂改动「加入对话」 |

## 明确不做的页（勿登记假入口）

模板市场、定价站、Discover、多工作区切换器、访客 Inbox UI（v2 前）、连接器 OAuth 目录——顶栏/页脚不得出现死链或假成功入口。
