# Align bind（拓扑；缺文件 = lx-align 停）

路径只用 `${project_root}` / `${prd_root}`，禁止 `../`。

## repos
- this:
    root: ${project_root}
    roles:
      frontend: frontend
      backend: backend

## prd
- root: ${project_root}/prd

## topics
# - pages:
#     claim: ${prd_root}/alignment/pages/pages.md
#     evidence_roles: [frontend, backend]

## writeback
- allowed: ${prd_root}/alignment/**
- allowed: ${prd_root}/slices/2026/v1-publish-live/design/*.aligned.md
- allowed: ${prd_root}/slices/2026/v4-marketing-home/design/*.aligned.md
- require_confirm: true
- changelog: never_auto
