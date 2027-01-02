# Changelog

## [Unreleased]

## [0.3.49] - 2027-01-02

- Docs: standardize the 11-language READMEs, market docs, and documentation gate.
- Release: patch version bump.

## [0.3.48] - 2026-12-27

- Compatibility: support DeepSeek Harness `0.4.0-rc.1` and Node `>=24.9.0 <25 || >=26.13.1`.

## [0.3.46] - 2026-12-24

- Compatibility: align with DeepSeek Harness 0.4.0-alpha.1 (`dsh-v0.4.0-alpha.1`); refresh devDependencies/toolchain pins, append-only peer/engines clauses, and the five-language README verification stamps.

## [0.3.45] - 2026-12-23

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.3.44] - 2026-12-21

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.3.43] - 2026-12-20

- Add v2 modules, tests and main-entry wiring.


## [0.3.42] - 2026-12-18

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.4 (2026-12-18) and refresh all five README verification stamps and compatibility rows; devDependencies and toolchain pins are aligned to 0.3.0-rc.4 (cordis 4.2.1, schemastery 3.20.1, loader/include 1.2.1).
- Docs: rewrite the CUA relationship note in `README.md`/`README-en.md` and add it to `README-es.md`/`README-hi.md`/`README-pt.md`. Official Computer Use is now the built-in `ui-cua` setting (enabled by default on macOS/Windows since 0.3.0-rc.3); `@deepseek-ai/dsh-cua-bundle` was retired in 0.3.0-rc.2. The dsh-click differentiators are unchanged (basedOn freshness, double process-identity checks, focusFallback: never). No runtime code/API change.

## [0.3.41] - 2026-12-15

### Fixed

- Docs/assets: refreshed README hero assets for 0.3.41 (version footer).
- Security, correctness, documentation, and DSH 0.3.x compatibility fixes from the 2026-12-14 audit; peer dependencies and docs aligned to the 0.3 line.

## [0.3.40] - 2026-12-15

### Fixed

- Security, correctness, documentation, and DSH 0.3.x compatibility fixes from the 2026-12-14 audit; peer dependencies aligned to the 0.3 line.
- Docs: refresh the verified-host row in all five READMEs to `dsh-v0.3.0-rc.1` (2026-12-12) and add the missing `>=0.2.3-0 <0.3.0-0` arm to the stated `engines.dsh` so it matches `package.json`. No code/API change.

## [0.3.39] - 2026-12-13

### Changed

- Image assets are now labelled as **Illustrative mockup** (frames rendered from real command output, not screenshots): README captions/alt text were corrected, and `capture.json`/`screenshots.json` record the illustrative flag. No code/API change.

## [0.3.38] - 2026-12-13

### Changed

- README language filenames switched from `README.<lang>.md` to `README-<lang>.md` so the npm package page selects `README.md` (npm takes the alphabetically last `README*` file). Five-language switch links, `package.json#files`, and packaging checks were updated accordingly. No code/API change.

## [0.3.37] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-rc.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.3.36] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-alpha.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-alpha.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.3.35] - 2026-12-05

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.4 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.3.34] - 2026-11-22

### Changed

- Marketplace display metadata: icon, localized title/description, author.

## [0.3.33] - 2026-11-22

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.1 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.3.32] - 2026-11-20

### Fixed

- **A stalled executable lookup is now bounded by the helper deadline instead of the harness tool timeout (#38).** `invoke()` awaited `resolvePowershell()` *before* arming `AbortSignal.timeout(helperTimeoutMs)`, so a slow `resolveExecutable('powershell.exe')` (PATH scan, UNC/PATHEXT entry, cold AV) could consume the whole harness tool budget before any helper process existed, with no helper-side error. The deadline is now armed first and passed into `resolveExecutable`; an aborted lookup fails closed with `HELPER_TIMEOUT` and drops the cached promise so a later call retries. Regression: a fake subprocess whose lookup hangs must be rejected within the configured deadline, and a lookup that fails outright still reports `HELPER_MISSING`.

## [0.3.31] - 2026-11-18

### Fixed

- **A flat but bright window frame is no longer discarded as blank.** The blank-frame check treated any 16x16 sample with a luminance standard deviation below 2 as empty, so on 200% scaling an unfocused, empty window whose title bar matches its client area (sd 1.66, mean 37.7) was judged blank and fell back to `CopyFromScreen`, which captured whatever covered it — the occlusion bug from #6/#35 returning for flat content. A failed `PrintWindow` frame is flat *and* dark (mean 0, whether transparent or opaque black), so the variance rule now also requires mean < 8; the 99%-dark rule and the colour-count rule for the no-flag fallback are unchanged. Reported with a 12-sample matrix in #35.

## [0.3.29] - 2026-11-13

### Added

- **`captureMethod` and `scope` on `screen_shot` results.** `captureMethod` names the path that produced the pixels (`printwindow-fullcontent` / `printwindow` / `copyfromscreen`), and `scope` says what was captured (`window` / `primary` / `virtual`). `scope: "virtual"` captures the whole virtual desktop (`SM_XVIRTUALSCREEN` family); it is opt-in, defaults to `primary`, and is marked experimental because the multi-monitor/negative-origin path is not fully verified.
- **Minimized windows are reported honestly.** `app_list` marks them `minimized: true` and omits `rect` (Windows reports the `-32000` placeholder rectangle while iconified), and `screen_shot` / `screen_read` refuse them with `WINDOW_MINIMIZED` instead of capturing a broken frame.

### Fixed

- **Window screenshots no longer depend on occlusion (the main #6/#35 bug).** The helper now tries `PrintWindow(hwnd, hdc, PW_RENDERFULLCONTENT)` first, falls back to `PrintWindow(0)`, and only then to `CopyFromScreen`. A captured frame is rejected as blank by sampled checks on the 40px-inset 16x16 grid (quantized colour count and luminance standard deviation) plus a 99%-dark test on a 32x32 full-frame grid. Measured on Windows 11: a fully covered Explorer window produced byte-identical `PrintWindow(2)` frames across two different occluders, while `CopyFromScreen` captured the occluder and changed between runs. The colour-count rule is applied only to the no-flag fallback: a legitimate all-white Chrome page measured 3 quantized colours with a luminance sd of 9.6, so applying that rule to `PrintWindow(2)` would reject valid frames.
- **One target resolver for `snapshot` / `tree` / `shot`.** `snapshot` used to read only `args.windowId`, so `{"op":"snapshot","args":{"target":{"windowId":N}}}` silently reported the foreground window. All three now read `args.target`, with the legacy top-level `windowId` kept as a fallback. A `snapshot` with neither fails with `NO_TARGET` instead of guessing.
- **`shot` without a target documents and reports the primary screen**, not the foreground window; `screen_read` keeps the foreground default because it is a tree walk.
- **A window capture and its `shotHash` now come from one frame.** The hash used to be computed from a second capture, which could disagree with the shipped image and with the capture path that was reported.

## [0.3.28] - 2026-11-13

### Fixed

- **The helper is now DPI-aware, so every coordinate and screenshot is in physical pixels.** `powershell.exe` starts DPI-unaware, so `GetWindowRect` / `GetSystemMetrics` / `GetClientRect` returned logical pixels while UIA `BoundingRectangle` and the screen DC were physical. On a 200% display that is a clean 2x mismatch: `screen_shot` allocated a 1920x1080 bitmap and BitBlt copied the top-left 1920x1080 of the 3840x2160 surface (a crop, not a scaled image), and elements in the right/bottom half failed the client-area check. The helper now sets Per-Monitor V2 (`SetProcessDpiAwarenessContext(-4)`) before any window API, falling back to `SetProcessDpiAwareness(2)` and `SetProcessDPIAware()`. Fixes the size/unit half of #35.
- New read-only `metrics` op returns the effective DPI awareness, screen and virtual-screen metrics and the monitor count, so a user can report the DPI state without taking a screenshot.

## [0.3.27] - 2026-11-05

### Changed

- **Host 0.2.2 line support.** devDependencies move from `0.2.1-rc.2` to `0.2.2-rc.1`, `@deepseek-ai/cordis` to `^4.1.0`, the include/loader plugins to `^1.1.0`, and schemastery to `~3.19.0` so one copy resolves against `@deepseek-ai/dsh-llm` 0.2.2. Add `@deepseek-ai/dsh-tool-executor-native` and `@deepseek-ai/dsh-session-projection` (both 0.2.2-rc.1) plus `@deepseek-ai/dsh-package-manifest`, which dsh-llm 0.2.2 types import without declaring. `engines.dsh` appends `>=0.2.2-0 <0.3.0` (append-only) and `engines.node` becomes `^22.19.0 || >=24.9.0`.

### Fixed

- **Batch tool dispatch in the suites and the Loader runner.** 0.2.2 replaced the single-call `tools.execute({ callId, name, arguments })` with `ToolBatchInput` → `ToolBatchResult`; every call site now builds a one-call batch (`calls: [{ type: 'tool-call', id, name, arguments: JSON.stringify(...) }]`) and projects `results[0].result`, so the assertions keep their flat result shape.
- **Raw execution is behind a pluggable executor.** The test harness mounts `@deepseek-ai/dsh-tool-executor-native` right after `ToolRuntime`, and the Loader composition profile carries its row; without them `ctx.tools.execute()` has no provider.
- **Loader failures surface again.** `cordis` 4.1.0 settles a failed row's error on that row's fiber instead of rejecting `loader.await()`, so `scripts/loader-runner.mjs` now awaits every row fiber after `loader.await()`; the invalid-config and default-export negations fail on the real reason instead of a downstream missing-tool symptom. The row-state scan remains as a fallback.
- **Approval service mounting in the harness.** `ApprovalService` 0.2.2 statically injects `sessionProjections`, so the harness constructs `SessionProjectionRegistry` on the root context before mounting it, and the `systemPrompt` stub gains `context` / `getContextOrder` because the service registers an approval-policy context section.
- **Invalid-config composition case timeout.** Its three sequential child boots now import the full 0.2.2 host graph and can exceed the 5 s vitest default on a drvfs/Windows mount; the case gets an explicit 30 s budget inside the runner's own 120 s spawn timeout.

## [0.3.24] - 2026-10-19

### Fixed

- **Real keyboard input and foreground focus for the Windows helper (PR #21).** `type` now uses `SendInput` with `KEYEVENTF_UNICODE` (CJK-safe) instead of relying only on posted `WM_CHAR`, and element/key actions can bring the target window to the foreground via `AttachThreadInput` + `SetForegroundWindow` + `SetFocus`. The UIA `ValuePattern` fast path remains. Credit: @LIU12312-Source.

## [0.3.23] - 2026-10-19

### Fixed

- **`elementId` click/type and every `key` combination on Windows (issue #20).** `Find-ElementByRuntimeId` builds an `Int32[]` and passes it via the `PropertyCondition` constructor; the F-key/digit map uses explicit parentheses around the arithmetic; and the A–Z map iterates `65..90` with string keys, matching `Post-KeyCombo`'s lookup. Three one-line helper defects that made these paths throw before posting input.

## [0.3.22] - 2026-10-18

### Changed

- Move `tsdown`/`typescript` (and `@types/react` where present) from runtime dependencies to devDependencies. Git installs still build: pnpm installs devDependencies for a git dependency and runs `prepare`; npm tarballs ship the built `lib/`. The runtime tree no longer carries the build chain.

## [0.3.21] - 2026-10-18

### Changed

- Add a 1280×720 hero and a 960×540, 4-second terminal GIF rendered from the test run; `screenshots.json` is an object array and `capture.json` records the command.

## [0.3.20] - 2026-10-17

### Changed

- Compatibility: `engines.dsh` -> `>=0.2.1-0 <0.3.0`; devDependencies to `0.2.1-rc.2`; add `@deepseek-ai/dsh-working-directory`.

### Verified

- The Windows mount path already declares `subprocess` in `inject` (`src/index.ts`), the click helper already uses `GetClientRect` + `ScreenToClient` + `ClientToScreen`, and the element/key helper paths are covered by the native fake tests. No new backend or platform work.

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.3.19] - 2026-10-10

### Changed

- The README now carries the terminal demo and an animated version of it: the same
  real run, shown assembling line by line. The static image stays as the primary
  one, because a crawler or an assistant can read a PNG and cannot read a GIF.

  Both frames are that plugin's own output — the card is generated by running its
  code over its own fixture, not drawn by hand.


## [0.3.18] - 2026-10-05

### Changed

- Correct the release date in the previous section, which was stamped with the literal string `undefined` by the release stamper. No content or behaviour change; the version is bumped only because npm will not republish an existing version.


## [0.3.17] - 2026-10-04

undefined

## [0.3.16] - 2026-10-04


### Fixed

- The two Loader negative regressions in `tests/composition.spec.ts` fail on the real reason again. `cordis-plugin-loader@1.0.6-alpha.1` (the loader the `0.2.1-alpha.1` host line resolves) dropped the failure surface `await()` had in 1.0.4: its body only drains `_initTask || fiber.inertia`, and cordis's `Fiber._reload()` reports a rejected row through `ctx.logger.error` while parking the fiber in `FiberState.FAILED` — a report this exporter-less composition swallowed. Both cases therefore exited non-zero on the runner's own downstream "screen_shot tool is missing from the tools registry" symptom instead of the loader's reason. `scripts/loader-runner.mjs` now walks `ctx.loader.entries()` and re-throws the first failed row's logged error (`rethrowFirstFailedRow`; `DSH_LOADER_RUNNER_NO_RETHROW=1` disables it for re-measurement only), so the invalid-config negation sees `$.maxScreenshotSide` / `$.focusFallback` / `$.requireApproval` and the default-export negation sees cordis's `cannot get property "tools" without inject` again. No shipped behavior changes; the fix is confined to the test/dev runner.

### Changed

- Host pins move to `0.2.1-alpha.1`; re-verified against that host line. Every `@deepseek-ai/dsh-*` dev/test dependency now pins `0.2.1-alpha.1`, the `dshWorkshop.compatibility.dshVersions` timeline appends `0.2.1-alpha.1`, and the compatibility baseline in every README records the `dsh-v0.2.1-alpha.1` host. The declared host ranges (`engines.dsh` and the `peerDependencies` union) gain the `|| >=0.2.0-0 <0.3.0 || >=0.2.1-0 <0.3.0` clauses: the previous upper bound was `<0.2.0`, which under semver rejects every 0.2.x host, so the probe host itself was not installable. Nothing was narrowed — the `0.1.x` clauses are unchanged, in place and in order.

## [0.3.15] - 2026-09-25

### Changed

- Host pins move to `0.1.7-rc.2`; re-verified against that host line. Every `@deepseek-ai/dsh-*` dev/test dependency now pins `0.1.7-rc.2`, the `dshWorkshop.compatibility.dshVersions` timeline appends `0.1.7-rc.2`, and the compatibility baseline in every README records the `dsh-v0.1.7-rc.2` host. The declared host ranges (`engines.dsh` and the `peerDependencies` union) are deliberately **unchanged** — they already admit `0.1.7-rc.2`, and a range is what the manifest accepts, not what has been tested.

## [0.3.14] - 2026-09-24
### Changed

- Move the `@deepseek-ai/dsh-*` host pins to the published `0.1.7-rc.1` line and re-verify this plugin against that host line.
- `dshWorkshop.compatibility.dshVersions` records `0.1.7-rc.1`; the five-language README compatibility rows name `dsh-v0.1.7-rc.1`.

## [0.3.13] - 2026-09-23

### Changed

- Move the `@deepseek-ai/dsh-*` dev/test pins to the published `0.1.7-alpha.2` line and record `0.1.7-alpha.2` in `dshWorkshop.compatibility.dshVersions`; the monthly Compat workflow now installs the `0.1.7-alpha.2` host (`dsh-base` + `dsh-headless`) instead of `0.1.6-alpha.2`.
- Append `|| >=0.1.7-0 <0.2.0` to every declared host range — the `engines.dsh` field and all seven `@deepseek-ai/dsh-*` peer ranges. Under semver's prerelease rule a range whose only prerelease comparators sit on earlier tuples cannot admit a later alpha, so the previous band excluded the very host line this release targets. No previously supported host line is dropped, and the ranges remain declarations read back rather than enforced.
- Raise the `@deepseek-ai/cordis` dev/test pin to `^4.0.4`.

### Docs

- All five READMEs now name `dsh-v0.1.7-alpha.2` as the verified line, and the `Development` block's `typecheck:ci` note no longer claims the ruler measures the published `0.1.5-rc.2` types; `AGENTS.md` is corrected the same way in its `tests/` layout entry and its `Checks` section, which had still named `0.1.2-rc.1` as the line the package ships against.

## [0.3.12] - 2026-09-19

### Added

- `pnpm run check:lockfile` (`scripts/check-lockfile-drift.mjs`) fails fast when `package.json` and `pnpm-lock.yaml` disagree; the probe is read-only and the documented checks chain runs it alongside the other gates.

### Changed

- The release workflow now publishes through **npm trusted publishing** (OIDC) instead of the long-lived `NPM_TOKEN` secret: `setup-node` no longer sets `registry-url` (its empty `_authToken` line made the registry answer 404 on PUT), npm is upgraded to >= 11.5.1 before publishing, and the "NPM_TOKEN is not set -> skip" guard is gone so a missing publisher cannot turn a release into a silent no-op.
## [0.3.11] - 2026-09-18

### Fixed

- Declare `subprocess` as a hard inject. The Windows backend spawns `native/win32/dsh-click-helper.ps1` through `ctx.subprocess`, but the dependency was never declared — a composition without the subprocess row mounted the tools and then failed at call time instead of keeping the plugin pending until its dependency existed.
- The audit gate no longer probes the append implementation's source text. On the `0.1.6-alpha.2` line `Session.append`'s third parameter carries a `SurfaceIntent` and only for surface-eligible event types, so an out-of-repo non-surface type can never be stamped with an `ignorable` marker; an unmarked unknown event would make a later reader refuse the stored log. `appendAuditEvent` now returns `'appended' | 'skipped-unknown-host'` and the two call sites surface the skip once per session as a warning. Tool outcomes are unchanged.
- `app_launch` with no arguments omits `-ArgumentList` instead of binding an empty array, which could fail the launch outright.
- Clicks and wheel posts map screen coordinates to the client area through `ScreenToClient`/`GetClientRect` instead of subtracting the window rectangle (which includes the border and title bar, so the old mapping landed roughly 8px/31px off). The mapping is non-regressive: if the interop call is unavailable the rectangle arithmetic and its containment check still run.
- A refused focus fallback is now visible: `focusFallback: 'allow'` records the `SetForegroundWindow` verdict in the action outcome's `detail` instead of discarding it, so the model can see that the OS kept another window in front.

### Changed

- Document the real tool surface: `screen_find` is part of `capability.invocation`, and the "eight tools" wording in the source headers is now "nine tools" (the registry has registered nine all along).
- Declare `dsh.manifestVersion: 1` and the canonical three-clause `engines.dsh` (G-3).
- Implement the new `SubprocessRuntime.terminalEnvironment` member and `SubprocessHandle.control` field in the scripted test providers (0.1.6-alpha.1 extended the subprocess seam); the Loader composition profile now carries the `dsh-subprocess-local` row the new hard inject requires.

## [0.3.10] - 2026-09-12

### Changed

- Rename the four translated READMEs to `README-<lang>.md`. npm selects the package-page readme as the first markdown file matching its `{README,README.*}` glob (`@npmcli/package-json`, publish path), and that glob order puts `README.<lang>.md` ahead of `README.md` — so npm was serving the Simplified-Chinese file for this package too (measured on 15/15 sampled packages of the family). The new names sit outside the glob, so the English source is served again. No content changed apart from the language-switcher link each translation holds to its siblings, and the repo readme gate still passes. Takes effect with the next release; an already-published version cannot gain a corrected readme retroactively.
- Pin the `@deepseek-ai/dsh-*` dev/test dependencies to the published `0.1.5-rc.2` line and record `0.1.5-rc.2` in `dshWorkshop.compatibility.dshVersions`; the monthly Compat workflow now runs against `0.1.5-rc.2`. The peer range `>=0.1.2-rc.1 <0.2.0 || >=0.1.5-alpha.1 <0.2.0` is unchanged, so no supported host line is dropped.

## [0.3.9] - 2026-09-10

### Changed

- Pin the `@deepseek-ai/dsh-*` dev/test dependencies to the published `0.1.5-rc.1` line and record `0.1.5-rc.1` in `dshWorkshop.compatibility.dshVersions`; the monthly Compat workflow now runs against `0.1.5-rc.1`. The peer range `>=0.1.2-rc.1 <0.2.0 || >=0.1.5-alpha.1 <0.2.0` is unchanged, so no supported host line is dropped.

### Docs

- Refresh the five-language README compatibility baseline to `dsh-v0.1.5-rc.1` (verified 2026-09-10).

## [0.3.8] - 2026-09-09

### Changed

- Align the `@deepseek-ai/dsh-*` peer ranges to `>=0.1.2-rc.1 <0.2.0 || >=0.1.5-alpha.1 <0.2.0` and pin the dev/test dependencies to the published `0.1.5-alpha.1` line: adaptation to DeepSeek Harness `dsh-v0.1.5-alpha.1` (session format V3, `ctx.agent` removal, `Inbox` type-only interface); runtime behavior is unchanged for every supported host line.
- Record `0.1.5-alpha.1` in `dshWorkshop.compatibility.dshVersions`.

### Docs

- Refresh the five-language README compatibility baseline to `dsh-v0.1.5-alpha.1` (verified 2026-09-09).

## [0.3.7] - 2026-09-08

### Docs

- Repair GBK mojibake in the package.json description: the em dash was corrupted to the U+9225 U+003F marker pair; the description is restored to the clean pre-corruption text; no behavior change.

## [0.3.6] - 2026-09-07

### Docs

- Fix the DSH plugin badge URL: shields.io rejects the four-segment static badge form with "404 badge not found"; the label now uses the documented double-dash form (`dsh--plugin`), rendering identically; no behavior change.

## [0.3.5] - 2026-09-07

### Fixed

- Align the `@deepseek-ai/dsh-*` peer ranges to `>=0.1.2-rc.1 <0.2.0`: the older `>=0.1.0-rc.8 <0.2.0` band resolved to only the `0.1.0-rc.8` prerelease under registry-driven resolution and broke fresh tarball installs; no behavior change.

### Docs

- Refresh the five-language README support-version wording: the verified GitHub tag `dsh-v0.1.3-alpha.1` now leads the compatibility claim, while npm `0.1.2-rc.1` stays the published dependency-pin line (peers `>=0.1.2-rc.1 <0.2.0`); no behavior change.


## [0.3.4] - 2026-09-04

### Changed

- Align the devDependency pins to the published dsh `0.1.2-rc.1` line, bump the `dshWorkshop` compatibility list and the compat CI harness probes, and re-verify the adaptation claims; no behavior change.

## [0.3.3] - 2026-09-02

### Docs

- Sync the five-language READMEs to the 0.1.2-alpha.5 facts; no behavior change.

## [0.3.2] - 2026-09-02

### Changed

- Align the devDependency pins to the published dsh 0.1.2-alpha.5 line and re-verify the adaptation claims; no behavior change.

## [0.3.1] - 2026-09-01

### Changed

- Align the devDependency pins to the published dsh `0.1.2-alpha.3` line (9 `@deepseek-ai/dsh-*` packages) and align `cordis`/`schemastery` to `^4.0.2`/`^3.18.2`. The adaptive audit gate keeps failing safe on `0.1.2-alpha.3` (`Session.append` still cannot stamp the `ignorable` marker); the five-language READMEs record the alpha.3 fact.

## [0.3.0] - 2026-08-30

### Changed

- The `dsh-click/observed` / `dsh-click/action` audit appends now ride an adaptive gate: hosts that know the vocabulary append plainly, hosts with the `ignorable` envelope append with the marker, and envelope-less hosts (`0.1.0-rc.6`–`0.1.0-rc.8`, `0.1.1-rc.2`, and `0.1.2-alpha.1`, which removed the envelope and fails closed on unknown types at read) get no append — their tool results remain the reconstructable audit trail. This prevents polluting session logs with unknown event types on 0.1.2-alpha.1 and later.

### Fixed

- Tests no longer import the `CallId` brand from `@deepseek-ai/dsh-llm` (renamed to `ToolCallId` on host master): the call-id brand is now derived from the `dsh-tools` execution contract, staying green on both the published rc line and the 0.1.2-alpha.1 checkout.

## [0.2.0] - 2026-08-26

### Added

- OCR and visual grounding providers for no-UIA windows.

## [0.1.4] - 2026-08-23

### Added

- Three-interface assertions (model schema + canonical value + content blocks) for `screen_shot` and `click`, completing the U2 tool-surface coverage alongside the existing `screen_read` assertion.

## [0.1.3] - 2026-08-22

### Changed

- Harness peers upgraded from `0.1.0-rc.8` to `0.1.1-rc.2`: all `@deepseek-ai/dsh-*` devDependencies pinned to `0.1.1-rc.2`, `dshWorkshop.compatibility.dshVersions` targets `0.1.1-rc.2`, and the CI/Compat workflow pins (`@deepseek-ai/dsh`, `dsh-base`, `dsh-headless`, published-types typecheck) moved to `0.1.1-rc.2`. peerDependencies stay `>=0.1.0-rc.8 <0.2.0` (no 0.1.1-rc.2-only API is required).
- Verified the `dsh-attachment` seam against 0.1.1-rc.2: `saveImage` still returns the canonical `ImageAttachmentRef` (`attachmentId`/`mediaType`/`bytes`/`width`/`height`) and the `ImageAttachmentLimits` six-field shape (`maxImageBytes`, `maxImagesPerMessage`, `maxMessageImageBytes`, `maxImagePixels`, `maxImageDimension`, `mediaTypes`) is unchanged for consumers; no source change was required.

## [0.1.2] - 2026-08-21

### Added

- `auditSessionEvents` config option (default `true`): set `false` to stop appending `dsh-click/observed` / `dsh-click/action` session audit events. The `0.1.0-rc.6`–`0.1.0-rc.8` harness peers expose no append-envelope (`ignorable`) option for plugin events, so the two-argument audit appends land as required-on-read events; harnesses whose session reader uses a static event whitelist (DeepSeek Harness rc.6–rc.8 `KNOWN_SESSION_EVENT_TYPES`) refuse to resume such sessions with "event type ... unknown to this harness and not marked ignorable". Disabling the audit append is the workaround until the harness gains a plugin-event registration surface.

### Changed

- Harness peers upgraded from `0.1.0-rc.6` to `0.1.0-rc.8`: all `@deepseek-ai/dsh-*` devDependencies pinned to `0.1.0-rc.8`, peerDependencies widened to `>=0.1.0-rc.8 <0.2.0`, and the declared compatibility now targets `0.1.0-rc.8`.

## [0.1.1] - 2026-08-16

### Fixed

- PowerShell helper rewritten as BOM-prefixed ASCII so Windows PowerShell 5.1 parses it on every system codepage (Windows CI matrix).
- `pnpm-workspace.yaml` now declares `allowBuilds` for esbuild, node-pty, and dsh-subprocess-local — clean installs no longer fail with `ERR_PNPM_IGNORED_BUILDS`.

### Docs

- Install sections in all five READMEs document the `allowBuilds` snippet for `ERR_PNPM_IGNORED_BUILDS`.

## [0.1.0] - 2026-08-16

### Added

- Eight desktop-control tools behind one safety boundary: `screen_shot`, `screen_read` (structured accessibility tree + pixel hints for text-only models), `click`, `type`, `scroll`, `key`, `app_list`, `app_launch`.
- Windows native helper (`native/win32/dsh-click-helper.ps1`) driven over the `ctx.subprocess` seam with a JSON wire protocol (UIAutomation + posted input, never stealing foreground focus).
- Safety boundary on every mutating action: fresh-observation requirement (`basedOn`) with pixel-hash staleness rejection, approval gate (configurable window allowlist), process-identity verification before and after each action, and `type` rollback.
- `dsh-click/observed` and `dsh-click/action` session audit events (sanitized, log-only).
- Optional backend seam (`dsh-click/backend`) so embeddings and tests can pre-select the desktop backend.
- Schemastery configuration with fail-loud bounds; every tunable documented in `cordis.patch.yml` and the five-language READMEs.

### Changed

- Sanitizers: secret values stop at control characters, tabs collapse to a single space, and `sanitizeVisible` redacts before sanitizing.
- Session audit appends use the two-argument `Session.append` form so the package typechecks and runs on the pinned `0.1.0-rc.6` peers (those builds have no append-envelope option).

### Fixed

- Tool definitions now satisfy the strict `defineTool` schema typing (parameter `required: true as const`, output-schema tuples, schema-inferred execute/render signatures).
- Test harness double-registration of the subprocess service (Cordis services self-register on construction).
