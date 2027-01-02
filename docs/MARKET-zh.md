# dsh-click

面向 DeepSeek Harness 的 Windows 原生桌面控制插件（UIA）——让模型先观察窗口无障碍树与截图，再在审批、观察新鲜度与进程身份双校验保护下执行窗口级点击、输入、滚动、快捷键与应用启动。

## 核心亮点

- **无障碍树 + 像素双通道观察**：`screen_read` 提取 Windows UIA 控件树与元素 ID，`screen_shot` 捕获窗口或屏幕图像，纯文本与多模态模型均可使用。
- **`basedOn` 新鲜度门禁**：所有写入动作必须引用最新 `observationId`，若像素或控件树已漂移（`staleCheckPixels` / `staleCheckTree`）或超过 `maxObservationAgeMs`，立即拒绝并要求重新观察。
- **进程身份双校验（`PROCESS_CHANGED`）**：执行前核对目标窗口的 PID 与可执行映像路径，防止窗口句柄被替换或误操作其他进程。
- **默认不抢前台与全量审计**：`focusFallback` 默认为 `never`，避免打断用户前台输入；写入动作默认经 `requireApproval` 审批，并记录 `dsh-click/observed` 与 `dsh-click/action` 会话审计事件。

## 快速安装与上手

```sh
dsh plugin --profile web add dsh-click
```

1. 重启目标 DSH profile，注册 9 个桌面观察与操作工具（`screen_shot`、`screen_read`、`screen_find`、`app_list`、`click`、`type`、`scroll`、`key`、`app_launch`）。
2. 在会话中先执行只读观察（如 `app_list`、`screen_read`）获取 `observationId`，再基于该 ID 发起审批保护的点击或输入。

## 权限与安全边界

- 声明权限：`fs:read`、`subprocess:spawn`（仅用于启动 Windows UIA helper）、`session:append`、`network:none`、`native-code:none`。
- 仅支持 **Windows**（`platforms: ["win32"]`）；受 Windows UIPI 隔离限制，普通权限运行的 DSH 无法操作管理员提权窗口。
- 与 DSH 内置 `ui-cua` 并存时不冲突；如偏好 `dsh-click` 的 `basedOn` 新鲜度与进程双校验，可在 profile patch 中将 `ui-cua` 的 `config.enabled` 设为 `false`。

## 兼容性

- DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`（已兼容 `0.4.1-alpha.1` 默认 PTC 模式）
- Node.js `^24.22.3 || >=26.13.1` · 平台 `win32` · 协议 `harness-profile` · 许可证 `Apache-2.0`
