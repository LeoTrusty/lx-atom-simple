
---

## 1. prd 仓（产品）

### 1.1 建议树

```
prd/
├── README.md                      # 三仓约定：路径、本地读写、changelog 挂 slice
├── AGENTS.md                      # （可选）
│
├── alignment/                     # ── B · 全局业务对齐真源（跨切片维护；默认 md）
│   ├── README.md                  # 谁写、写回约定
│   ├── glossary/
│   │   └── terms.md
│   ├── pages/
│   │   └── pages.md               # 路由全链路 / 页面跳转关系（入口→下一跳；非仅 SEO）
│   ├── seo/                       # 无可不做
│   │   └── meta.md                # 页面级 title/description/canonical 等
│   ├── display/
│   │   └── formats.md
│   ├── analytics/
│   │   ├── events.md
│   │   └── funnels.md
│   ├── access/
│   │   └── matrix.md
│   └── compliance/                # 有则建
│       └── policies.md
│
└── slices/                        # ── A · 切片；changelog 与之同目录
    └── YYYY/
        └── <slice-id>-<slug>/
            ├── README.md          # 本期 what/why、空错拒、具名不做、能力清单
            ├── handoff.md         # 锁定项与开放问题
            ├── refs.md            # 点名将改的 B（路径+键，不贴全表）
            ├── rules/             # 争议规则 / Feature（可选）
            └── changelog/         # ── 本切片相关前后对比 · 仅产品产出
                ├── DIFF.md        # 变更前/后合在同一文件 + 影响面/非目标
                └── meta.md
```