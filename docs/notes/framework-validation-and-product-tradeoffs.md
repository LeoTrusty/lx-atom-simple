# lx-atom-simple · 框架验证说明（兼产品实现取舍）

**status:** `notes`（unmanaged，非协议面）  
**日期:** 2026-12-14  
**主目的:** 对 **ai-first 快发框架** 做端到端测试与验证；产品切片是载体，不是本笔记的第一主语。  
**框架根:** [`https://github.com/LeoTrusty/lx-ai-dev`](https://github.com/LeoTrusty/lx-ai-dev)（本仓主要用其驱动：explore → align/spec/build/verify/review）  
**谱系:** `lx-ai-dev` = 对蒸馏产物 [`cn-design-skills`](https://github.com/LeoTrusty/cn-design-skills) 的 **二次开发**（上游积木 / packs / 约束笔记；本仓验证的是二次开发后的外围与流程，不是把上游当最终交付面）  
**依据:** 本仓 `.steward/explore/out` · `.lx/iter/2026.12.1` · `.lx-config` · `STATUS.md` · `prd/slices/2026/v1–v4` · 实现面 · `docs/notes/lv-ai-dev-框架改善-agent-design.md`  
**口径:** 愿望与路线图写在本笔记；不升格 standing/protocol。未宣称 `built` 的项不以「已验收」叙述。

---

## 0. 这篇在说什么

| 层 | 角色 |
|----|------|
| **主问题** | 基于 `cn-design-skills` 二次开发的 **lx-ai-dev**（+ steward）能否支撑「有边界的产品切片 → 可演示代码 → 可复核」 |
| **载体** | Atoms 类建站 demo：`v1-publish-live`（C1–C3 测 H1）及少量周边（营销壳、design skill） |
| **证据面** | explore 产出、`.lx` change 工件、仓库实现、Docker 可起；**不是**对外宣称产品已建成 |

读法：先看 §1 框架旅程与验证态，再看 §2–§4 产品取舍（解释「框架被拿去造了什么」），§5 扩展优先级 **框架验证优先于产品膨胀**。  
**上手点 brief / 改一刀：** 直接用 [`docs/notes/input_simple.md`](./input_simple.md)（§2.1）。

---

## 1. 对 ai-first 框架的测试与验证

### 1.1 谱系与用了什么

```text
cn-design-skills（蒸馏产物 / 上游积木）
        ↓ 二次开发
lx-ai-dev（快发外围：commands · .lx 迭代 · config 钩子 · periphery）
        ↓ 本仓试验
lx-atom-simple（explore → .lx/iter → 可演示竖切）
```

| 组件 | 路径 / 说明 |
|------|-------------|
| 上游蒸馏 | [`https://github.com/LeoTrusty/cn-design-skills`](https://github.com/LeoTrusty/cn-design-skills)（packs / skills / 约束与 eval 题面等；lx-ai-dev 常软链或对照其笔记） |
| 框架本体 | [`https://github.com/LeoTrusty/lx-ai-dev`](https://github.com/LeoTrusty/lx-ai-dev)（对上游的二次开发；本仓按其对齐 `.lx` 迭代） |
| 技术调研 | 本仓 `.steward/explore/out/*`（landscape / candidate-map / channel-report） |
| 迭代开发 | 本仓 `.lx/iter/2026.12.1/<change>/`（meta · align · impl-spec · slices/tasks · verification · review） |
| 仓级钩子 | 本仓 `.lx-config/`（`align.bind` + `*_before`）；**高级能力尚未验证**（见 §1.4） |
| 文档治理 | `AGENTS.md` · `docs/MAP.md` · `STATUS.md` · `.steward/docs.toml`（standing/protocol 升格需人确认） |

### 1.2 旅程（已跑过的形状）

```text
.steward/explore/out          →  选型 / 景观 / 候选图
        ↓
prd/slices + design(+aligned) →  产品边界与 handoff（unmanaged prd）
        ↓
.lx/iter/2026.12.1/<change>   →  align → spec → build → verify
        ↓
仓库实现 + STATUS              →  可演示主路径；review 多仍「待独立会话」
```

**Explore 题包（本仓已有）：**

| 目录 | 大致用途 |
|------|----------|
| `atoms-like-builder` | 对标建站器景观 |
| `v1-publish-live-stack` | 栈与目录选型（纪要进 `docs/notes/…技术栈与目录.md`） |
| `workbench-chat-preview` | Studio Chat/Preview 面 |
| `studio-workspace-ide` | 工程工作区：**未做与路线图**（见 [`studio-workspace-ide-backlog.md`](./studio-workspace-ide-backlog.md)；**未**升格正式 slice） |
| `official-site-design-theme` | 官网主题景观（喂 v4） |

**Iter `2026.12.1` 已开 change（本仓）：**

| change | 相对框架验证的意义 |
|--------|-------------------|
| `v1-publish-live` | 大切片：全栈主路径，测 align→spec→build 厚度与跨面契约 |
| `workbench-ui` / `studio-composer-layout` | UI 中小 change，测拆分粒度 |
| `v4-marketing-home` / `marketing-nav-header` | 营销壳；含 align 子目录样例 |
| `design-skill-studio` | 跨 FE/API/agent 薄横切，测 skills 注入与双文件 slices/tasks |

### 1.3 框架侧：已验证 vs 未验证

| 能力 | 状态 |
|------|------|
| Explore → 笔记/选型落地 | **有证据**（out 目录 + 技术栈笔记 + 实现） |
| `.lx` 迭代：Spec / Build / Verify 工件链 | **多次跑通**（各 change 有 impl-spec / verification 等） |
| 大切片 + 多包 monorepo 落地 | **可演示**（auth/build/SSE/publish/Docker） |
| 独立 `lx-review`（Author 外会话） | **普遍未做**；`review.md` / STATUS 多写「待独立 `lx-review`」 |
| 宣称 change `built` / 产品第一期完成 | **未宣称**；验收仍欠完整 `lx-verify` 行为证据 |
| **`.lx-config` 高级功能** | **尚未验证**（见下） |

### 1.4 `.lx-config`：高级功能未验证（明确登记）

本仓已有文件，但 **自定义 before / overlay 未当成「框架能力已验证」**：

| 文件 | 用途（自述） | 验证态 |
|------|--------------|--------|
| `align.bind.md` | align 拓扑（repos/prd/topics/writeback） | 已在用（基础绑定） |
| `align_before.md` | `lx-align` 开场；缺 = no-op | **自定义内容未充分验证** |
| `spec_before.md` | `lx-spec` 开场；缺 = no-op | 同上 |
| `verify_before.md` | `lx-verify` 外围命令 overlay | **未实跑团队命令**（示例仍偏注释） |
| `review_before` / 自定义 review 规则 | — | **未见 / 未跑** |

待验命题（与框架改善笔记一致）：

1. 填短「真约束」进 `*_before.md` 后，align/spec/verify **行为是否可观察地变化**；缺文件是否仍 no-op。  
2. 自定义 review 规则 vs 默认：缺陷发现、误报、token、墙钟。  
3. before 文件进读集的时机与上限（避免钩子本身吞 token）。

### 1.5 框架取舍（为何用本仓当试验田）

| 选了 | 代价 / 没选 |
|------|-------------|
| 真实 monorepo + 长墙钟 Worker/Agent，而不是玩具 TODO | 验证成本高；一次失败也难「假绿」 |
| 窄产品切片（C1–C3）压范围 | 产品完成度有意不完整，避免框架验证被功能清单淹没 |
| 流程证据落 `.lx` + STATUS，不靠口头 | review/verify 欠独立跑时，**不能**把「有目录」当成「已验证」 |
| `.lx-config` 先占位 | 高级钩子未验前，不对外说框架「配置面完备」 |

---

## 2. 载体产品：定位与实现思路（摘要）

本仓产品主语是 **v1-publish-live**：打通「口述 → 可预览多页站 → 对话迭代 → 显式发布」，用来测产品假设 **H1**。对框架而言：这是 **足够难、边界清晰** 的一条竖切。

| 做 | 不做（有意） |
|----|--------------|
| C1 生成 · C2 迭代 · C3 Publish/Update/Unpublish | C4 Inbox（v2）· 密钥/额度/点选（v3）· 对标全站 |

**架构一句话：** 浏览器只打 Nest REST（含任务 SSE）；Next 为壳；生成站为不可变 revision（blob）；Worker 调 `@atoms/agent`（库，非对外 HTTP）；改 `live_*` 只走 Owner publish。Preview ≠ Live。

```text
App (Next) ──REST/SSE──► API (Nest)
                           ├─► Postgres
                           ├─► Redis（BullMQ + 任务 Stream）
                           └─► Blob ◄── Worker ──► @atoms/agent
```

关键产品取舍：BullMQ+Redis 换跨进程简单性；静态站+blob 换工程 IDE；stub 登录/邮件/无 key 构建换内测速度。早期笔记中的 PG SKIP LOCKED 已让位给 BullMQ——**以代码与 STATUS 为准**。

更细的 FE/Agent/目录约定见 `docs/notes/v1-publish-live-技术栈与目录.md`（部分段落可能滞后）。

### 2.1 项目输入内容用法

演示 / 自测 / 给别人试用时，**不要从零编 brief**：粘贴 [`docs/notes/input_simple.md`](./input_simple.md)。

| 用法 | 哪里贴 | 约定 |
|------|--------|------|
| 开站 | 首页 Hero 或新建会话 brief | 三要素：**给谁 / 提供什么 / 访客下一步** |
| 迭代 | Studio 对话「改一刀」 | 短句即可（主色、加页、CTA、移动端导航等） |

笔记内已备 6 条开站 brief（作品集、咖啡店、B2B SaaS、活动报名、知识服务、招聘）+ 若干迭代例句。写 brief 尽量带上**受众 + 交付物 + 明确 CTA**，生成更稳。样例正文只维护在 `input_simple.md`，本说明不复写。

---

## 3. 载体完成度（产品面）

### 3.1 总判

**主路径已接线，可对内演示；未宣称 `built`。**  
对框架：说明 Build 链路能出可运行系统；**不**说明 verify/review/config 高级面已闭合。

### 3.2 已做（实现）

仓结构（pnpm：app/preview/backend/agent/shared）；auth stub；workspace/project（含 `designSkillId`）；studio join；generate/iterate + BullMQ Worker；SSE；blob/hosting；publish 人闸；营销 `/` + Studio 壳；FE UI 协议初入；Docker 单机（PG/Redis/api/worker/app）。

### 3.3 薄弱 / 未做

| 类 | 例 |
|----|----|
| 欠 verify | 全链 e2e、SSE 客户端稳定性、H1 行为证据 |
| 欠托管观感 | CDN/公网 OSS 直出、站点图片管线 |
| 有意不做 | C4、密钥、点选、额度、工程 IDE 树（未做与路线图：[`studio-workspace-ide-backlog.md`](./studio-workspace-ide-backlog.md)） |
| 文档漂移 | 技术栈笔记仍可能写 SKIP LOCKED |

---

## 4. 若继续投入：优先级（框架验证优先）

原则：

1. **先闭合框架证据链**（独立 review、真跑 verify、`.lx-config` 高级钩子可证伪）  
2. **再**用同一载体收口产品 P0（外发可打开、Preview≠Live）  
3. 产品 v2/v3/IDE **不得**在框架钩子未验、v1 未 verify 时并行摊薄  

### F0 — 框架（本仓试验的下一刀）

| 动作 | 为何优先 |
|------|----------|
| 独立会话 `lx-review` 1～2 个 ready change | 今日最大缺口：Author 自建工件 ≠ 已评审 |
| 实跑 `lx-verify`（含可选 `verify_before` overlay） | 把「可演示」升级为「有行为证据」 |
| 验证 `.lx-config`：`*_before` 有/无差异 + no-op | **高级功能未验证**；不验则不能写进框架能力清单 |
| 自定义 review 规则对比默认（token/漏检） | 直接反哺 lx-ai-dev agent design |
| slices/tasks 拆分与 impl-spec 架构图约定 | 见 `docs/notes/lv-ai-dev-框架改善-agent-design.md` |

### P0 — 载体产品收口（服务「竖切够硬」）

| 动作 | 说明 |
|------|------|
| 模型 key + 稳定 blob + `APP_ORIGIN` | Docker up ≠ 外发可用 |
| Preview/Live 文案与失败保持旧版 | 护栏；也是 review 必检样例 |
| 回写过时选型笔记 | 降低后续 agent 读集噪声 |

### P1+ — 产品扩展（闸后）

| 序 | 项 | 闸 |
|----|----|-----|
| P1 | CDN/OSS 读路径、图片最小集、skill 打磨 | v1 可 verify 之后 |
| P2 | v2 Inbox · v3 信任面 · v4 剩余页 | H1 未证伪；密钥场景才强制 v3 |
| P3 | `studio-workspace-ide` 升格 | 先按 [`studio-workspace-ide-backlog.md`](./studio-workspace-ide-backlog.md)（未做与路线图）；正式 slice + handoff 后再开 |
| P4 | 自定义域 / Git / Stripe… | 总框触发计数，禁对标膨胀 |

**不建议：** 框架 F0 未做完就同时开 Inbox + 密钥库 + IDE；或把 Agent 做成「操作系统」叙事。

---

## 5. 一页结论

- **主结论：** 本仓是 **lx-ai-dev**（由 [`cn-design-skills`](https://github.com/LeoTrusty/cn-design-skills) 蒸馏产物二次开发）的试验田；explore → `.lx/iter/2026.12.1` 已多次跑通出码；**独立 review、完整 verify、`.lx-config` 高级功能仍未验证**。  
- **载体结论：** v1 主路径与 Docker 可演示；未 `built`；C4/信任/IDE 有意未做。  
- **再投入：** F0 框架证据与 `.lx-config` → P0 产品外发稳定 → 再按闸开产品扩展；改善项记账见框架改善笔记。

---

## 6. 相关路径

| 路径 | 用途 |
|------|------|
| [`cn-design-skills`](https://github.com/LeoTrusty/cn-design-skills) | 蒸馏上游；lx-ai-dev 二次开发基座 |
| [`lx-ai-dev`](https://github.com/LeoTrusty/lx-ai-dev) | 框架本体（二次开发面） |
| `.steward/explore/out/` | 技术调研产出 |
| `.lx/iter/2026.12.1/` | 本轮迭代 change |
| `.lx/config.toml` | 当前 iteration = `2026.12.1` |
| `.lx-config/` | 仓级 align/spec/verify 钩子（**高级未验**） |
| `STATUS.md` · `docs/MAP.md` | 当前态 / FE 锚点 |
| `docs/notes/lv-ai-dev-框架改善-agent-design.md` | 框架摩擦与待验实验 |
| `docs/notes/v1-publish-live-技术栈与目录.md` | 产品选型纪要 |
| `docs/notes/input_simple.md` | 开站 brief /「改一刀」可粘贴样例 |
| [`docs/notes/studio-workspace-ide-backlog.md`](./studio-workspace-ide-backlog.md) | 工程工作区 **未做与路线图**（非正式 slice；能力边界 / 未做清单 / 实现顺序） |
| `prd/slices/2026/v1-publish-live/` | 载体第一期能力 |
| `docker/README.md` | 单机部署 |
