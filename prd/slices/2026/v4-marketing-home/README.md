# 切片 v4-marketing-home

**status:** `draft`  
**slice-id:** `v4-marketing-home`  
**依赖：** `v1-publish-live` 已有登录/注册入口可接（不必等 v1 对外发布完成才开工；**对外宣称「官网完成」须 CTA 能进真实 Studio**）。  
**what/why：** 用裁剪后的品牌首页，让外人能看懂「这是什么」并进 Studio 开聊；替换现有测试页。  
**不做：** 新营销接口、对标全站 mega-menu、计费真源、CMS/新闻后台。

输入草稿：`prd/drafts/ui/01-home-content-and-links.md` · `02-about-content-and-links.md`  
景观（制作面/主题）：`.steward/explore/out/official-site-design-theme/`（本切片不 Adopt 技术选型）。

---

## Clarify — 问题陈述 · `cn-product-problem-framing`

**问题句：** 当独立创业者或内测访客第一次接触本产品时，他们需要在未进入 Studio 前弄清「能做什么、下一步点哪」，否则只能对着应用壳或测试页猜测，导致无法开聊、也无法把公网链接当可信入口发出去。

**目标机会（解空间，非功能清单）：** 提供一条「看懂 → 愿意尝试」的公开入口，使后续生成/发布（v1）有可指认的门面。

**滩头：** 中文访客、需要向他人展示「我们在做 AI 建站」的团队成员；触发日 = 对外介绍 / 首次听说。  
**反画像（可观察拒收）：** 要求对标 Atoms 全量解决方案/提示词目录、或要求本期自建 Discover/模板列表后端的需求 → **本期拒做**。  
**今日失败：** 仅有测试页或直接丢进 Studio，外人无法建立品牌语境。

**假设（公开写出）：**

| ID | 假设 |
|----|------|
| A1 | 裁剪首页（非全量对标）足够支撑「可聊」 |
| A2 | Hero **保留输入框**；提交后跳现有 `frontend/app` 创作页（`/`），**不需新营销 API**、不做过渡设计 |
| A3 | 列表墙可先静态/省略；对方公开列表契约未钉死前不阻塞首页 |

---

## 假设登记 · `cn-product-hypothesis-register`

| ID | 类 | 主张 | 证据今 | 如何证伪 | 阈值（预登记） | 决策 |
|----|-----|------|--------|----------|----------------|------|
| **H-M1（主）** | desirability | 滩头访客在首次到达品牌首页后，会在同会话内走入登录/注册或创作入口 | 对标 IA 实读；无本品行为数据 | 上线后窗口内进 Studio 率过低 | 合格会话中 ≥25% 发生进 Studio 意图 → 留；&lt;8% → 改 IA/文案或停扩站 | 本期主测 |
| H-M2 | usability | 裁掉八 Agent / mega-menu 后，访客仍能在一屏内说出产品一句话 | 无 | 可用性走查 ≥5 人中多数说不清 | 初值待测 | 次级；不单开能力 |
| H-M3 | feasibility | 静态内容 + 链到 v1 足以上线可聊首页 | 产品已确认「不需新接口」 | 设计被迫发明 BFF/列表服务才能过审 | 出现「必须新接口」阻断 → 砍列表回静态或延期列表 | 护栏假设 |

证据梯：说 &lt; 行为 &lt; 付费。本期只推到**行为**（进 Studio）。

---

## Quantify — 成功指标 · `cn-product-outcome-metrics`

| 层 | 指标 | 定义 | 窗口 | 基线 |
|----|------|------|------|------|
| Outcome | 进编程页率 | 分子：同会话内从营销 Hero 提交并到达现有 `/` 创作页的访客；分母：品牌首页独立访客会话 | 上线后连续 7 日 | **初值待测**；阈值见 H-M1 |
| Leading | Hero 提交率 | Hero 非空提交次数 / 首页会话 | 同窗 | 初值待测 |
| Leading | 滚过 Hero | 会话中出现「能构建什么」或信任墙曝光 | 同窗 | 初值待测 |
| Guardrail | 死链 / 假成功 | 范围内导航与 CTA 不得 404；不得展示「列表已加载」却空造数据 | 发布验收 | 0 容忍假成功 |
| Guardrail | 预览≠产品宣称 | 作品预览卡不得暗示已发布到访客自己的生产域 | 验收 | 文案可观察 |

**不做主指标：** 页面 PV、注册总数（终身累加）、是否复刻对标定价数字。

---

## 旅程优先级 · `cn-product-journey-priority`

| 旅程 | Why now | Empty | Error | Deny |
|------|---------|-------|-------|------|
| J1 看懂并进入编程页 | 主测 H-M1；骨架脊椎 | 营销首页可独立打开；输入为空时不跳转或就地提示 | 跳转失败可见；创作页沿用现有错态 | 无（公开营销页） |
| J2 扫一眼关于我们 | Footer 信任补全；深度可砍 | About 可薄；缺新闻时不假装有动态源 | About 资源失败 → 静态兜底或隐藏块 | N/A |
| J3 范围内导航不迷路 | 护栏 | 未做的菜单项**不出现**或标明未开 | 链出站失败由浏览器处理 | 把未做能力链进半成品页 → Deny（产品禁装） |

v1–v3 旅程不重开。本切片不接访客提交 / 密钥 / 额度。

---

## MVP 切刀 · `cn-product-mvp-cut`

### 本期能力（只这些）

| ID | 能力 | 用户可观察 | 对应 |
|----|------|------------|------|
| C1 | 裁剪品牌首页 | Hero 一句话 + **输入框**；「能构建什么」等展示；底栏可再转化 | J1 · US-M1 |
| C2 | 输入后进编程页 | Hero 提交 → 现有 `frontend/app` **`/` 创作页**（复用现码）；brief 带入；头栏登录仍可达；**无过渡页** | J1 · US-M2 |
| C3 | 薄 About + 最小页脚 | Footer「关于我们」可达；页脚仅含本期真实链接（关于、登录、必要外链） | J2 · US-M3 |

**接口：** **本期不开发新营销接口。** 列表/新闻默认静态或省略。

### 具名不做

| 功能 | 本期 workaround | 重访 |
|------|-----------------|------|
| 对标全量 mega-menu（解决方案/提示词全树） | 顶栏最多：首页锚点 · 关于 · 登录/注册 | 运营要求多着陆页且有内容 owner |
| 八 Agent 人设墙 / Race·SEO·Ads 能力矩阵全抄 | 价值主张文字条 | 产品真有对应 Agent 对外承诺 |
| Discover/模板列表接对方或自建 API | 静态卡或整段省略 | 公开契约钉死 **或** 自建列表有数据源 |
| 定价真源 / 支付 / Enterprise 询价流 | 可链「稍后」或静态示意表（非承诺价） | 计费切片立项 |
| CMS/新闻后台、多语言产品化 | About 静态段落；单语中文 | 周更新闻或双语需求工单 |
| 整页第三方模板整仓替换（Mainline/Arcline/Frontier） | 只借 IA；实现用 **shadcn Blocks** | 团队明确要整模板起新仓 |
| Tailwind Plus / Framer / Webflow / GWD | 与现 Radix/`components/ui` 不对齐 | 永不作为本期默认 |
| 完整 DTCG/Style Dictionary 流水线 | shadcn 主题变量 + Tailwind v4 `@theme` | 多品牌/多主题出现 |

---

## 关键例子 · `cn-product-example-mapping`

**故事焦点：** C2「输入后进编程页」（勿在营销页重做生成，勿做过渡页）。

| 规则 | 关键例子（意图路径） |
|------|----------------------|
| 有文案提交 → 现创作页且带 brief | 访客在营销 Hero 输入 brief → 提交 → 到达现有 `/`（Home）；输入框/草稿可见同一文案 |
| 空提交不假装进入 | 未填内容点提交 → 留在营销页并提示，或不启用提交 |
| 创作页复用现码 | 到达后的生成/登录/项目列表行为 = 现 `frontend/app/src/app/page.tsx`，**不**新做过渡壳 |
| 未做能力不得装成可点通 | 顶栏不出现「模板/发现」若本期无页 |
| 无新接口 | 跳转与带 brief 仅前端；不新开营销 BFF |

**已关闭：**「是否带 brief」→ **必须带**（可 query / 现有 `briefDraft`）。

---

## 实现顺序（同一条链）

1. **前端栈：** `frontend/app` 升到 **Tailwind v4**；补齐官网所需 shadcn 组件（与现有 `Button` 同目录）  
2. 用 **shadcn Blocks** 拼 C1 营销首页（含 **输入框**；替换对外测试门面）  
3. C2：提交 → 现有 `/` 创作页并写入 brief（**零过渡设计**）  
4. C3 薄 About + 页脚清洗  
5. 验收：死链、brief 丢失、H-M1 埋点意向  

**Blocks 建议映射（非路由树，供 frontend pack）：** Hero（**输入 + 提交跳转**）→ Logo/Stats → Feature → FAQ → CTA（可同样进 `/`）→ Footer。

---

## Decision · Stress · Pivot · Weakest · `cn-product-design`

### Decision

| Decision | Solves | Worsens | Change it when… |
|----------|--------|---------|-----------------|
| 官网 = 裁剪静态门面，不接新 API | 最快可聊；避免 Discover 契约坑 | 动态列表弱 | 列表成为转化主因且有稳定数据源 |
| Hero 输入 → 现 `/` 创作页（带 brief） | 复用现编程页；营销不重复生成 | 多一跳；路由需拆营销 vs 创作 | 发现 brief 常丢或双首页混淆再改携带方式 |
| 不做过渡页/过渡动效 | 最快可聊 | 品牌→工具切换生硬 | 转化数据显示需要中间引导页再开 |
| 顶栏极简，拒 mega-menu | 降范围 | 对标观感落差 | 内容团队有多着陆页且维护人力到位 |
| **样式 = shadcn Blocks** | 与现 `components/ui`/Radix/CVA 同源；可直接用官方块 | 视觉不如整站精品模板「开箱炫」 | Blocks 覆盖不了且付费模板可证省工时 |
| **CSS = Tailwind v4** | 对齐 Blocks/新文档；`@theme` 管 token | 需一次升级现仓 Tailwind 3 | 升级失败则暂留 v3 并只抄块结构（回退触发） |

### Stress

| 故障 | 缓解 |
|------|------|
| 认证服务挂 | CTA 明确失败；首页其余只读仍可用 |
| 外链（GitHub/YouTube）挂 | 不影响进 Studio；卡片可藏 |
| 静态资源 404 | 发布验收拦；回滚上一版门面 |
| 误把预览卡当成「已发布产品站」 | 文案区分展示 vs 用户生产域 |
| 埋点缺失 | 至少能手工数 CTA→登录；缺则 H-M1 不可裁决 → 补最小事件 |

### Pivot

| 若信号… | 只重画… |
|---------|----------|
| H-M1 &lt;8% | Hero/CTA 文案与位置；不先开 API |
| 访客要找定价/模板 | 加一页静态或外链；仍拒自研列表除非契约好 |
| v1 登录未就绪 | 门面可内测；**不对外宣称官网完成** |
| 法务：对标文案/数字不可用 | 换自有文案；IA 骨架可留 |

### Weakest

H-M1 阈值与埋点均为**初值待测**；若上线却不记「进 Studio」，切片无法证伪主假设。

### Skills composed

`cn-product-problem-framing` · `cn-product-hypothesis-register` · `cn-product-outcome-metrics` · `cn-product-journey-priority` · `cn-product-mvp-cut` · `cn-product-example-mapping` · `cn-product-gherkin` · `cn-product-handoff` · `cn-product-design`

### Decision delta

| Decision | Prior | New | Trigger evidence | Action |
|----------|-------|-----|------------------|--------|
| 官网样式栈 | 未锁（explore 候选） | **shadcn Blocks + Tailwind v4** | 产品确认「按建议」；现仓已是 shadcn 半套 | PATCH handoff/README/refs |
| 整模板 Adopt | 开放参考 Mainline 等 | **拒整仓替换**；仅 Blocks 渐进 | 与 monorepo UI 对齐优先 | LOCK |
| Hero 交互 | 开放「可先只跳登录」 | **保留输入框 → 带 brief 跳现 `/` 创作页；无过渡设计** | 产品确认 | PATCH handoff/README/features |
