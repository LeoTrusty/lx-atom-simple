# glossary/terms.md — 领域词典

跨端统一对象名与状态名。切片只声明「本期引入/改名」；正文在此。

| 术语 / 别名 | 定义 | 允许取值（业务面） | 禁混用 |
|-------------|------|-------------------|--------|
| **Workspace** / 工作区 | 项目容器；当前产品默认一个「默认工作区」 | — | 勿与 Project 混称 |
| **Project** / 项目 | 一次建站工作单元；当前仅 Web | `kind=web`（本期） | 勿称「站点」代替项目（站点指生成产物） |
| **Brief** | 用户描述业务的输入；生成前提 | 三要素：给谁 / 提供什么 / 访客下一步；澄清 ≤3 次仍缺则不生成 | 勿与 Chat 普通消息混称 |
| **Studio** | 项目内创作壳：Chat + Preview + 发布入口 | — | 勿与营销首页 `/` 混称 |
| **Task** / 构建任务 | 一次生成或迭代的主任务；同时至多一个 | 种类：`generate` \| `iterate`；状态：`idle` \| `running` \| `stopping` \| `succeeded` \| `failed` \| `rejected` | 勿与 PublishJob 混称 |
| **Preview** / 预览 | 尚未（或尚未更新到）公网的可点击站 | 业务呈现：`none`（尚无成功预览）\| `ready`；失败见展示口径 | **禁止**标成「已上线 / live」 |
| **Live** / 公网版 | 已发布、未登录可打开的稳定公网版本 | `never`（从未发布）\| `public`（已上线）\| `unpublished`（曾上线后取消公开） | 勿与 Preview URL 混称 |
| **Publish** / 发布 | 把某预览修订推成公网版的人闸动作 | 意图：`publish`（首次）\| `update`（有未上线更改）\| `unpublish`（取消公开） | 勿把「生成成功」叫发布 |
| **PublishJob** | 一次发布意图的后台作业 | `queued` \| `running` \| `succeeded` \| `failed` \| `dead` | 勿与 Task 混称 |
| **Revision** | 一次构建产物的版本指针 | — | 业务面不暴露 blob 实现 |
| **Gate** / 人闸 | 发布/更新/取消公开前的确认相位 | 客户端相位：`idle` \| `confirming` \| `submitting` \| `reconciling` | 勿与登录门禁混称 |
| **Membership** / 成员角色 | 工作区内身份 | `owner` \| `editor` \| `viewer` | 勿与「公开访客」混称 |
| **公开访客** / Visitor（营销） | 未登录、可读品牌页与已 public 的 live 站 | — | 勿与「表单提交访客」自动等同（v2 才有提交） |
| **Inbox** / 访客提交 | 已启用后端后留下的一条业务数据（联系/报价等） | 测试 Inbox vs 生产 Inbox；生产默认空库 | v2；v1 表单须诚实「未保存」 |
| **Secrets** / 密钥库 | 命名凭证；Chat 只引用名不收值 | Test / Production 分值 | v3；禁止密钥进 Chat |
| **Credits** / 额度 | 构建消耗的可见余额 | 耗尽：拒**新构建**；已发布站仍可访问 | v3；勿与 ops kill 混称 |
| **Kill**（平台闸） | 运维过载开关；非角色权限 | `killGenerate` \| `killPublish` | 勿写成「额度用尽」 |
