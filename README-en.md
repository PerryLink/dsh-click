# dsh-click

> Let the model see the screen and take action—every mutating step requires approval, and every observation and action is audited.

[简体中文](README.md) · **English** · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![npm](https://img.shields.io/npm/v/dsh-click?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-click) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-click/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-click/actions/workflows/ci.yml) [![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![npm downloads](https://img.shields.io/npm/dm/dsh-click?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-click) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-click?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-click?ref=badge)

```sh
dsh plugin --profile web add dsh-click
```

> Community plugin, unaffiliated with DeepSeek. Canonical repository: [PerryLink/dsh-click](https://github.com/PerryLink/dsh-click) ([Gitee mirror](https://gitee.com/perrylink/dsh-click)).

<!-- automd:npm-downloads -->
> npm total downloads: **25,761** (2026-08-16 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-08-16:2026-12-21/dsh-click); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Introduction

`dsh-click` is a Windows-native desktop control plugin for DeepSeek Harness. It exposes the Windows UI Automation (UIA) accessibility tree alongside window screenshots so models can inspect desktop state, then executes approval-gated click, type, scroll, key, and app-launch operations while recording every observation and action in session audit events.

> Relation to official built-in Computer Use (`ui-cua`): Since DSH `0.3.0-rc.3`, built-in `ui-cua` is enabled by default on Windows and macOS. `dsh-click` differentiates on three safety guarantees: `basedOn` staleness rejection, dual process-identity verification (`PROCESS_CHANGED`), and non-intrusive focus handling (`focusFallback: never`). Skip this plugin if built-in `ui-cua` meets your needs; to disable built-in `ui-cua`, set `config.enabled: false` for `ui-cua` in your profile patch.

## Quick Start

1. Install the plugin into your target profile:

```sh
dsh plugin --profile web add dsh-click
```

2. Restart the DSH profile so the 9 observation and action tools register.
3. Run a safe read-only first prompt in chat (for example: *"Call `app_list` to list visible desktop windows and read the Notepad control tree with `screen_read`"*), then perform approval-gated mutating actions referencing the returned `observationId`.

> **Platform note**: **Windows only** (native Windows UIA). Due to Windows UIPI isolation, a standard-privilege DSH process cannot interact with elevated Administrator windows (such as Task Manager).

## Core Capabilities

- **Accessibility Tree + Pixel Dual Observation**: `screen_read` captures structured Windows UIA control trees with element IDs (such as `e12`, `e13`), while `screen_shot` captures window or screen imagery—usable by both text-only and multimodal models.
- **`basedOn` Staleness Gate**: Every mutating action must reference a recent `observationId`; if window pixels or the accessibility tree have drifted significantly, the action is rejected until the model re-observes.
- **Dual Process-Identity Verification**: Before executing an action, the helper verifies both process PID and executable image path; any mismatch returns `PROCESS_CHANGED` immediately.
- **Non-Stealing Focus & Approval Guardrails**: `focusFallback` defaults to `never` so background tasks do not steal keyboard focus; all mutating tools default to `requireApproval: true` and emit `dsh-click/observed` and `dsh-click/action` audit events.

## How It Works

![dsh-click workflow: Windows accessibility elements are read via screen_read into an observationId; mutating actions reference basedOn through staleness, approval, and process-identity gates before executing via the Windows UIA helper and logging audit events](docs/assets/dsh-click-flow-v5-light.svg)

Every interaction follows an observe → validate → approve → execute → audit loop. Read-only tools mint a timestamped `observationId` with snapshot digests; mutating tools validate observation age (`maxObservationAgeMs`), pixel/tree drift (`staleCheckPixels` / `staleCheckTree`), process identity, and user approval before invoking the Windows UIA helper and appending audit records to the session log.

## Commands, Tools & UI

| Tool | Kind | Approval | Purpose |
|---|---|---|---|
| `screen_shot` | Read-only | No | Capture a window or screen image and mint an `observationId` |
| `screen_read` | Read-only | No | Read the Windows UIA accessibility control tree of a target window |
| `screen_find` | Read-only | No | Search controls inside a window by name, control type, or attribute |
| `app_list` | Read-only | No | List visible desktop windows, titles, and process metadata |
| `click` | Mutating | Yes | Click a control or coordinate referencing a `basedOn` observation |
| `type` | Mutating | Yes | Type text into a target control |
| `scroll` | Mutating | Yes | Scroll within a target window or control region |
| `key` | Mutating | Yes | Send keyboard shortcuts or special keys |
| `app_launch` | Mutating | Yes | Launch a local desktop application |

## Configuration

The 8 most common configuration keys are listed below. For all 17 keys, types, and defaults, see [docs/configuration.md](docs/configuration.md).

| Key | Type | Default | Description |
|---|---|---|---|
| `requireApproval` | `boolean` | `true` | Require explicit user approval for every mutating action |
| `autoApproveWindows` | `string[]` | `[]` | Window title or process allowlist exempt from approval prompts |
| `focusFallback` | `'never' \| 'restore' \| 'steal'` | `'never'` | Focus policy when the target window is not in the foreground |
| `imageMode` | `'auto' \| 'always' \| 'never'` | `'auto'` | Policy for attaching screenshot payloads to observations |
| `staleCheckPixels` | `boolean` | `true` | Verify target region pixels have not drifted before acting |
| `staleCheckTree` | `boolean` | `true` | Verify the accessibility tree has not changed before acting |
| `maxObservationAgeMs` | `number` | `15000` | Maximum lifetime (ms) for reusing an `observationId` |
| `auditSessionEvents` | `boolean` | `true` | Append observation and action audit events to the session log |

## Security Boundaries, Permissions & Known Limitations

- **Declared Permissions**: `fs:read`, `subprocess:spawn` (for the Windows UIA helper), `session:append`, `network:none`, `native-code:none`.
- **Platform Scope**: Windows only (`platforms: ["win32"]`), relying on Windows UI Automation; not active on macOS or Linux.
- **UIPI Isolation**: Under standard Windows privileges, DSH cannot inject clicks or keystrokes into elevated (Administrator/UAC) windows.
- **Screenshots**: No real desktop capture is bundled yet; real captures will be added once collected in a controlled environment.

## Compatibility

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Platform `win32` · Protocol `harness-profile` · License `Apache-2.0`
<!-- automd:compat -->

## Extensions & Advanced Usage

- **Scoped Auto-Approval**: Configure `autoApproveWindows` for dedicated test harnesses or repetitive form windows while keeping all other desktop windows strictly approval-gated.
- **Session Audit Replay**: With `auditSessionEvents` enabled, `dsh-click/observed` and `dsh-click/action` events remain in the session log for downstream inspection and compliance review.

## FAQ

**Q: Can `dsh-click` and official built-in `ui-cua` run side by side?**
They will not crash each other, but their tool surfaces overlap. If you prefer `dsh-click`'s `basedOn` staleness gate and dual process-identity checks, disable `ui-cua` via `config.enabled: false` in your profile patch.

**Q: Why was my click rejected with `PROCESS_CHANGED` or a stale observation error?**
Between `screen_read` / `screen_shot` and the mutating call, the target window switched processes, changed visually/structurally, or exceeded `maxObservationAgeMs`. Re-observe and retry.

## Ecosystem & Interoperability

`dsh-click` is part of the PerryLink DSH plugin family and composes cleanly with memory, prompting, and workflow plugins. See the complete 99-plugin catalog in [docs/family.md](docs/family.md).

## Development & License

```sh
pnpm install
pnpm run check
```

Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
