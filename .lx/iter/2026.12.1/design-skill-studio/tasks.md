# tasks · design-skill-studio

| id | intent | depends-on | write-set | verify | surfaces | risk? |
|----|--------|------------|-----------|--------|----------|-------|
| T1 | 拷贝 skills + catalog + implementer 注入 | — | `packages/agent/skills/**`；`src/skills/*`；`createImplementer`/`types` | agent build + 注入断言 | agent | Y |
| T2 | Prisma + create/PATCH/studio | T1 | `schema.prisma`；migration；project/studio services | backend build；字段回显 | BE API | Y |
| T3 | Dialog + catalog FE + 选盘/chip | T2 | `components/ui/dialog.tsx`；`features/design-skill/*`；protocol components 表 | app build | FE | Y |
| T4 | Hero 提交直达 Studio；删 `/home`；导航 | T3 | `hero-prompt`；marketing；删 `app/home`；layout 链 | 无 `/home` 创作页；push `/p` | `flow-marketing-home` | Y |
| T5 | Studio 会话切换 + 换风格提示/快捷重生 | T4 | `app/p/[projectId]/page.tsx`；studio-chat；session switcher | build；路径存在 | `flow-studio-*` | N |

**Checkpoints：** T1/T2 包 build 绿；T4 后整前端 build；T5 后 verify。  
**Parallel：** 无（顺序依赖）。  
**Stop：** prisma migrate 失败 → 停；retry cap 2。
