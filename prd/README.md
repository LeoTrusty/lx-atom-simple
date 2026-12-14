# PRD 仓

- **全局业务对齐（B）：** `alignment/` — 术语 / 页面跳转 / SEO / 展示 / 埋点 / 权限 / 合规；见 `alignment/README.md`
- **全局草稿：** `drafts/`
- **实现切片索引：** `slices/2026/README.md`
  - 第一期：`slices/2026/v1-publish-live/`
  - 第二期：`slices/2026/v2-visitor-submit/`
  - 第三期：`slices/2026/v3-trust-floor/`
  - 第四期：`slices/2026/v4-marketing-home/`
- 目录约定备忘：`docs/notes/prd目录结构.md` · 各 md 职责：`docs/notes/prd-alignment-files.md`

正在实现哪一期，只消费 **那一期** 的 README + handoff + rules + `refs.md`，不要把其他 slice 或 `drafts/` 的后续能力混进来。跨切片名词/跳转/埋点以 `alignment/` 为准。
