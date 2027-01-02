# dsh-click Screenshot Storyboard

本文件规划 `dsh-click` 在 Windows 受控桌面环境中的真实 UI 截屏分镜与脱敏规范。既有架构图与演示图（`docs/assets/dsh-click-flow-v5-light.svg`、`docs/assets/dsh-click-demo.gif` 等）全部保留，后续真机实拍统一落盘至 `C:\dshcap\dsh-click\` 并经脱敏核验后再嵌入文档。

## 拍摄环境与脱敏要求

- 分辨率：`1440×900`（Windows 11，100% 缩放），亮色/暗色主题各 1 套。
- 宿主机环境：DSH Web GUI `0.4.1-alpha.1+`（PTC 默认模式），仅打开脱敏演示窗口（如空白记事本或示例计算器）。
- 脱敏检查：隐藏桌面图标、任务栏个人应用、用户名路径、令牌与私人聊天窗口。

## 分镜清单

| 编号 | 输出文件名（`C:\dshcap\dsh-click\`） | 画面焦点 | 操作步骤 |
| --- | --- | --- | --- |
| S1 | `01-app-list-screen-read.png` | `app_list` 与 `screen_read` 控件树返回 | 在会话中调用 `app_list` 与 `screen_read` 读取记事本窗口，展示返回的 `observationId` 与元素 ID |
| S2 | `02-approval-card-click.png` | 写入动作审批卡片（`requireApproval`） | 基于 `observationId` 触发 `type` / `click`，截取审批卡片上的目标窗口、PID 与动作摘要 |
| S3 | `03-stale-or-process-changed.png` | `basedOn` 过期或 `PROCESS_CHANGED` 拦截 | 窗口变化后复用旧 `observationId`，展示安全拦截提示与会话审计记录 |
