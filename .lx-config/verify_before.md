# Verify 外围（可选 overlay；缺文件 = no-op）

`lx-verify` 读取本文件后由 **agent** 执行命令，并写回
`.lx/iter/<iteration>/<change-id>/verification.md` 行：`check | status | citation`。
然后再跑本 skill 的 `bin/check-run-artifacts`。本文件 **不能** 关闸或把 UNVERIFIABLE 改口 PASS。

`when` 以当前 change 的 spec/meta 声明为准；未声明则跳过并在行里写明原因。

路径：用 `${project_root}`（目标仓绝对根，由 skill 注入）；禁止 `../`。

<!-- 示例（按需取消注释并改成仓内真实命令）：

## e2e_smoke
- when: ui_behavior_changed
- cmd: `pnpm -C ${project_root} e2e:smoke`
- citation: exit + ${project_root}/playwright-report/**

## unit_smoke
- when: always（或你们的 meta 约定）
- cmd: `pnpm -C ${project_root} test`
- citation: exit

-->
