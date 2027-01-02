# dsh-click

Windows-native desktop control (UIA) for DeepSeek Harness—inspect windows via the accessibility tree and screenshots, then execute approval-gated click, type, scroll, key, and app-launch actions protected by staleness and process-identity checks.

## Key Highlights

- **Accessibility Tree + Pixel Observation**: `screen_read` extracts the Windows UIA control tree with element IDs while `screen_shot` captures window or screen images, working for both text-only and multimodal models.
- **`basedOn` Staleness Gate**: Every mutating action must reference a fresh `observationId`; pixel or tree drift (`staleCheckPixels` / `staleCheckTree`) or expiry beyond `maxObservationAgeMs` rejects the action and requires re-observation.
- **Dual Process-Identity Verification (`PROCESS_CHANGED`)**: Verifies target window PID and executable image path before acting so window handle swaps never hit the wrong process.
- **Non-Intrusive Focus & Session Audit**: `focusFallback` defaults to `never` so background tasks do not steal keyboard focus; mutating actions require `requireApproval` by default and append `dsh-click/observed` and `dsh-click/action` audit events.

## Install & Quick Start

```sh
dsh plugin --profile web add dsh-click
```

1. Restart the target DSH profile to register all 9 tools (`screen_shot`, `screen_read`, `screen_find`, `app_list`, `click`, `type`, `scroll`, `key`, `app_launch`).
2. Start with a read-only observation (`app_list`, `screen_read`) to obtain an `observationId`, then invoke an approval-gated `click` or `type` referencing `basedOn`.

## Permissions & Safety Boundaries

- Declared permissions: `fs:read`, `subprocess:spawn` (Windows UIA helper only), `session:append`, `network:none`, `native-code:none`.
- **Windows only** (`platforms: ["win32"]`); under Windows UIPI, a non-elevated DSH process cannot send input to elevated (administrator) windows.
- Coexists safely with built-in `ui-cua`; to prefer `dsh-click`'s `basedOn` staleness and process-identity gates, set `ui-cua`'s `config.enabled: false` in your profile patch.

## Compatibility

- DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` (aligned with `0.4.1-alpha.1` default PTC mode)
- Node.js `^24.22.3 || >=26.13.1` · Platform `win32` · Protocol `harness-profile` · License `Apache-2.0`
