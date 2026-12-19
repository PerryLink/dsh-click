import { describe, expect, it } from 'vitest'
import {
  DesktopSingleWriterMutex,
  boundUiaDeltaPayload,
  isDesktopActionAllowed,
  resolveScaledCropRegion,
} from '../src/v2-desktop-guard.ts'

describe('dsh-click v2.0 desktop guard', () => {
  it('enforces single-writer mutex against concurrent CUA owners', () => {
    const mutex = new DesktopSingleWriterMutex()
    expect(mutex.acquire('dsh-click').acquired).toBe(true)
    expect(mutex.acquire('dsh-cua-bundle')).toEqual({ acquired: false, holder: 'dsh-click' })
    expect(mutex.release('dsh-click')).toBe(true)
    expect(mutex.acquire('dsh-cua-bundle').acquired).toBe(true)
  })

  it('bounds UIA delta payloads under maxBytes', () => {
    const res = boundUiaDeltaPayload('x'.repeat(200), 64)
    expect(res.truncated).toBe(true)
    expect(res.payload).toContain('[UIA_DELTA_TRUNCATED]')
  })

  it('scales 1:1 region crops by DPI and clamps to monitor bounds', () => {
    expect(resolveScaledCropRegion({ x: 100, y: 50, width: 200, height: 100 }, 1.5, { width: 1920, height: 1080 }))
      .toEqual({ x: 150, y: 75, width: 300, height: 150 })
  })

  it('enforces per-app capability tiers', () => {
    const policy = { 'excel.exe': 'click-scroll-only' as const, 'keepass.exe': 'read-only' as const }
    expect(isDesktopActionAllowed('excel.exe', 'click', policy)).toBe(true)
    expect(isDesktopActionAllowed('excel.exe', 'type', policy)).toBe(false)
    expect(isDesktopActionAllowed('keepass.exe', 'click', policy)).toBe(false)
  })
})
