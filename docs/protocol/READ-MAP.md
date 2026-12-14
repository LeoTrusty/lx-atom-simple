# READ-MAP

Changing → Read。有行按行命中；无行则 R0 = standing，不灌 `protocol_roots`。

| change | dirty | intent | read | skip |
|--------|-------|--------|------|------|
| FE 主题 / token / 字体 / 布局壳 | `frontend/app/src/app/globals.css` · `app/layout.tsx` · `components/app-shell.tsx` · `features/marketing/marketing-layout.tsx` | 改视觉基线或壳职责 | `docs/protocol/frontend/ui.md` | 灌 alignment 全文；切片 design 全文 |
| FE 通用组件增删改 | `frontend/app/src/components/ui/**` · `components/app-shell.tsx` | 扩展或改 primitive / 壳 API | `docs/protocol/frontend/components.md` + `ui.md` | 业务 feature 清单；灌 alignment |
