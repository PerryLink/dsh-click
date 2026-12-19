/**
 * v2.0 P0 desktop safety & perception controls for `dsh-click`:
 * - Single-Writer Mutex against `@deepseek-ai/dsh-cua-bundle` (prevents concurrent mouse/keyboard fights).
 * - Bounded UIA delta serializer (`MAX_UIA_DELTA_BYTES`) so Electron/spreadsheet trees never blow memory/context.
 * - 1:1 `region` / `zoom` crop validator with multi-monitor DPI scaling.
 * - Per-app capability tiers (`read-only | click-scroll-only | full`).
 *
 * @module dsh-click/v2-desktop-guard
 */

export type AppCapabilityTier = 'read-only' | 'click-scroll-only' | 'full'

export type DesktopActionKind = 'read' | 'click' | 'scroll' | 'type' | 'hotkey' | 'drag'

/** Default byte cap on `observeAfter` UIA delta payloads (64 KiB). */
export const MAX_UIA_DELTA_BYTES = 64 * 1024

/** Single-writer mutex shared with official CUA engines to prevent concurrent pointer/keyboard control. */
export class DesktopSingleWriterMutex {
  private holder: string | null = null
  private acquiredAt = 0

  acquire(owner: string, nowMs = Date.now()): { readonly acquired: boolean; readonly holder: string } {
    if (this.holder !== null && this.holder !== owner) {
      return { acquired: false, holder: this.holder }
    }
    this.holder = owner
    this.acquiredAt = nowMs
    return { acquired: true, holder: owner }
  }

  release(owner: string): boolean {
    if (this.holder !== owner) return false
    this.holder = null
    this.acquiredAt = 0
    return true
  }

  status(): { readonly holder: string | null; readonly acquiredAt: number } {
    return { holder: this.holder, acquiredAt: this.acquiredAt }
  }
}

/** Bound `observeAfter` UIA delta output strictly under `maxBytes`. */
export function boundUiaDeltaPayload(
  deltaJson: string,
  maxBytes = MAX_UIA_DELTA_BYTES,
): { readonly payload: string; readonly truncated: boolean; readonly bytes: number } {
  const bytes = Buffer.byteLength(deltaJson, 'utf8')
  if (bytes <= maxBytes) {
    return { payload: deltaJson, truncated: false, bytes }
  }
  const buf = Buffer.from(deltaJson, 'utf8').subarray(0, Math.max(0, maxBytes))
  const truncatedText = buf.toString('utf8')
  return {
    payload: `${truncatedText}…[UIA_DELTA_TRUNCATED]`,
    truncated: true,
    bytes,
  }
}

export interface CropRegion {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
}

/** Validate and scale a 1:1 `region` / `zoom` crop box for multi-monitor DPI. */
export function resolveScaledCropRegion(
  region: CropRegion,
  dpiScale: number,
  bounds: { readonly width: number; readonly height: number },
): CropRegion {
  if (!Number.isFinite(dpiScale) || dpiScale <= 0) {
    throw new RangeError(`invalid dpiScale: ${dpiScale}`)
  }
  const x = Math.max(0, Math.round(region.x * dpiScale))
  const y = Math.max(0, Math.round(region.y * dpiScale))
  const width = Math.min(bounds.width - x, Math.max(1, Math.round(region.width * dpiScale)))
  const height = Math.min(bounds.height - y, Math.max(1, Math.round(region.height * dpiScale)))
  if (width <= 0 || height <= 0) {
    throw new RangeError('crop region falls outside monitor bounds')
  }
  return { x, y, width, height }
}

/** Check whether an action is permitted under an application's capability tier. */
export function isDesktopActionAllowed(
  processName: string,
  action: DesktopActionKind,
  policy: Readonly<Record<string, AppCapabilityTier>>,
  defaultTier: AppCapabilityTier = 'read-only',
): boolean {
  const tier = policy[processName.toLowerCase()] ?? defaultTier
  if (tier === 'full') return true
  if (tier === 'click-scroll-only') return action === 'read' || action === 'click' || action === 'scroll'
  return action === 'read'
}
