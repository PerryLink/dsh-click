# dsh-click

> 让模型看见屏幕、动手操作——每个变更动作都过审批，每次观察与操作都留审计。

**简体中文** · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![npm](https://img.shields.io/npm/v/dsh-click?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-click) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-click/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-click/actions/workflows/ci.yml) [![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm downloads](https://img.shields.io/npm/dm/dsh-click?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-click) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-click?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-click?ref=badge)

```sh
dsh plugin --profile web add dsh-click
```

> 社区插件，与 DeepSeek 官方无关。唯一上游仓库：[PerryLink/dsh-click](https://github.com/PerryLink/dsh-click)（[Gitee 镜像](https://gitee.com/perrylink/dsh-click)）。

<!-- automd:npm-downloads -->
> npm 累计下载量：**25,761**（2026-08-16 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-08-16:2026-12-21/dsh-click)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-click` 是面向 DeepSeek Harness 的 Windows 原生桌面控制插件。它通过 Windows UI Automation（UIA）无障碍树与窗口截图让模型看见桌面状态，再通过受审批保护的点击、输入、滚动、快捷键与应用启动工具完成窗口级交互，并将每次观察与动作写入会话审计事件。

> 与官方内置 Computer Use（`ui-cua`）的关系：自 DSH `0.3.0-rc.3` 起官方内置 `ui-cua` 在 Windows 与 macOS 上默认开启。`dsh-click` 保留三条差异化安全约束：`basedOn` 新鲜度拒绝、进程身份双校验（`PROCESS_CHANGED`）与默认不抢前台（`focusFallback: never`）。如只需官方内置能力可不安装本插件；如需关闭内置 `ui-cua`，可在 profile patch 中将其 `config.enabled` 设为 `false`。

## 快速上手

1. 安装插件到目标 profile：

```sh
dsh plugin --profile web add dsh-click
```

2. 重启对应的 DSH profile，使 9 个桌面观察与操作工具注册生效。
3. 在会话中先发一条只读指令验活（例如：“调用 `app_list` 列出当前桌面可见窗口，并用 `screen_read` 读取记事本控件树”），获取 `observationId` 后再基于该 `observationId` 触发点击或输入，并在审批卡片中确认写入操作。

> **运行环境提示**：仅支持 **Windows**（基于原生 Windows UIA）；受 Windows UIPI 隔离限制，普通权限启动的 DSH 无法操作以管理员权限运行的窗口（如任务管理器）。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **无障碍树 + 像素双通道观察**：`screen_read` 提取窗口控件层级与元素 ID（如 `e12`、`e13`），`screen_shot` 抓取目标窗口或屏幕图像，纯文本模型与多模态模型均可使用。
- **`basedOn` 新鲜度门禁**：变更动作必须引用最近一次观察的 `observationId`；若窗口像素或无障碍树已发生显著变化，动作会被直接拒绝并要求重新观察。
- **进程身份双校验**：执行动作前核对目标窗口的进程 PID 与可执行映像路径，若窗口句柄被替换或切到其他进程则立即返回 `PROCESS_CHANGED` 拒绝执行。
- **默认不抢前台与审批门禁**：`focusFallback` 默认为 `never`，避免后台任务突然抢占用户键盘焦点；所有写入型动作默认经过 `requireApproval` 审批，并记录 `dsh-click/observed` 与 `dsh-click/action` 审计事件。

## 工作原理

![dsh-click 工作流：窗口无障碍元素经 screen_read 生成 observationId，变更动作携带 basedOn 穿过新鲜度、审批与进程身份校验，由 Windows UIA helper 执行并写入审计事件](docs/assets/dsh-click-flow-v5-light.svg)

每次交互严格遵循「观察 → 校验 → 审批 → 执行 → 审计」闭环：只读工具生成带时间戳与快照摘要的 `observationId`，写入工具在进入 Windows UIA helper 前依次校验观察时效（`maxObservationAgeMs`）、像素/树漂移（`staleCheckPixels` / `staleCheckTree`）、进程身份与用户审批策略，最终将结果回写会话日志。

## 命令、工具与界面

| 工具名称 | 类型 | 审批 | 作用说明 |
|---|---|---|---|
| `screen_shot` | 只读观察 | 否 | 捕获指定窗口或屏幕图像并生成 `observationId` |
| `screen_read` | 只读观察 | 否 | 读取目标窗口的 Windows UIA 无障碍控件树 |
| `screen_find` | 只读观察 | 否 | 按名称、控件类型或属性检索窗口内元素 |
| `app_list` | 只读观察 | 否 | 列出当前桌面可见窗口、标题与进程信息 |
| `click` | 写入动作 | 是 | 基于 `basedOn` 观察点击指定控件或坐标 |
| `type` | 写入动作 | 是 | 向目标控件输入文本内容 |
| `scroll` | 写入动作 | 是 | 在目标窗口或控件区域执行滚动 |
| `key` | 写入动作 | 是 | 发送组合键或功能键 |
| `app_launch` | 写入动作 | 是 | 启动指定的本地桌面应用程序 |

## 配置

以下列出最常用的 8 个核心配置键；全部 17 个配置键、类型与默认值见 [docs/configuration.md](docs/configuration.md)。

| 配置键 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `requireApproval` | `boolean` | `true` | 是否对所有写入动作强制要求用户审批 |
| `autoApproveWindows` | `string[]` | `[]` | 允许免审批操作的窗口标题/进程白名单 |
| `focusFallback` | `'never' \| 'restore' \| 'steal'` | `'never'` | 目标窗口不在前台时的焦点处理策略 |
| `imageMode` | `'auto' \| 'always' \| 'never'` | `'auto'` | 观察返回中附带截图数据的策略 |
| `staleCheckPixels` | `boolean` | `true` | 执行前校验目标区域像素是否已发生漂移 |
| `staleCheckTree` | `boolean` | `true` | 执行前校验无障碍控件树结构是否已变更 |
| `maxObservationAgeMs` | `number` | `15000` | `observationId` 允许复用的最长有效时间（毫秒） |
| `auditSessionEvents` | `boolean` | `true` | 是否向会话写入观察与动作审计事件 |

## 安全边界、权限与已知限制

- **声明权限**：`fs:read`、`subprocess:spawn`（仅用于拉起 Windows UIA helper）、`session:append`、`network:none`、`native-code:none`。
- **平台限制**：仅支持 Windows（`platforms: ["win32"]`），依赖 Windows UI Automation；macOS 与 Linux 环境不会启用。
- **权限隔离**：受 Windows UIPI 限制，普通权限下运行的 DSH 无法向以管理员权限（UAC 提权）启动的窗口发送输入或点击。
- **截图说明**：当前仓库未附带历史真机截图，待后续在受控桌面环境补充采集。

## 兼容性

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（兼容 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 平台 `win32` · 协议 `harness-profile` · 许可证 `Apache-2.0`
<!-- /automd:compat -->

## 扩展与进阶

- **按窗口白名单精细放行**：在自动化测试或固定表单录入场景下，可通过 `autoApproveWindows` 仅对特定测试窗口放行，保持其他桌面窗口严格审批。
- **配合审计日志复盘**：开启 `auditSessionEvents` 后，所有 `dsh-click/observed` 与 `dsh-click/action` 事件会随会话持久保存，可结合会话回放或分析插件核查自动化轨迹。

## FAQ

**Q：同时开启官方 `ui-cua` 和 `dsh-click` 会冲突吗？**
不会导致进程崩溃，但两套工具功能重叠，建议按需二选一；若优先使用 `dsh-click` 的 `basedOn` 新鲜度与进程双校验，可在 profile patch 中将 `ui-cua` 的 `config.enabled` 设为 `false`。

**Q：为什么点击动作提示 `PROCESS_CHANGED` 或观察过期？**
这表示从 `screen_read` / `screen_shot` 到执行动作期间，目标窗口的进程已切换、界面发生大幅变化或超过了 `maxObservationAgeMs`。让模型重新观察一次再执行即可。

## 生态与互操作

`dsh-click` 是 PerryLink DSH 插件家族成员，可与记忆、提示词与任务编排类插件协同使用。完整 99 个插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```sh
pnpm install
pnpm run check
```

基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
