/** Test cài đặt, chế độ máy tính + khớp với script đầu index.html. */
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  DESKTOP_MODE_KEY,
  desktopLayoutApplied,
  isNarrowDevice,
  MOBILE_VIEWPORT,
  viewportContent,
} from './desktopMode'
import {
  ACCENTS,
  accentColor,
  BACKGROUNDS,
  DEFAULT_SETTINGS,
  isDefaultSettings,
  normalizeSettings,
  SCALES,
  SETTINGS_KEY,
} from './settings'
import { INTRO_MS, introWait } from './intro'
import { THEME_KEY } from './theme'

describe('settings', () => {
  it('giá trị lạ / hỏng → mặc định, giá trị đúng giữ nguyên', () => {
    expect(normalizeSettings(null)).toEqual(DEFAULT_SETTINGS)
    expect(normalizeSettings({ scale: 'huge', background: 'toString', sound: 'yes' })).toEqual(DEFAULT_SETTINGS)
    const s = {
      scale: 'large',
      background: 'grid',
      accent: 'violet',
      reduceMotion: true,
      sound: false,
      voice: false,
      vibrate: false,
    } as const
    expect(normalizeSettings(s)).toEqual(s)
    expect(isDefaultSettings(DEFAULT_SETTINGS)).toBe(true)
    expect(isDefaultSettings({ ...DEFAULT_SETTINGS, vibrate: false })).toBe(false)
    expect(SCALES.medium.zoom).toBe(1)
    expect(accentColor('rose', true)).toBe('#fb7185')
    expect(accentColor('rose', false)).toBe('#e11d48')
  })
})

describe('desktopMode', () => {
  it('viewport, màn hẹp, đã áp dụng', () => {
    expect(viewportContent(true)).toBe('width=1280, viewport-fit=cover')
    expect(viewportContent(false)).toBe(MOBILE_VIEWPORT)
    expect(isNarrowDevice(390)).toBe(true)
    expect(isNarrowDevice(1440)).toBe(false)
    expect(desktopLayoutApplied(true, 1280)).toBe(true)
    expect(desktopLayoutApplied(true, 390)).toBe(false)
  })

  it('script đầu index.html dùng đúng khóa, chuỗi viewport, bảng màu', () => {
    const html = readFileSync(new URL('../../index.html', import.meta.url), 'utf8')
    expect(html).toContain(`'${DESKTOP_MODE_KEY}'`)
    expect(html).toContain(`'${viewportContent(true)}'`)
    expect(html).toContain(`content="${MOBILE_VIEWPORT}"`)
    expect(html).toContain(`'${SETTINGS_KEY}'`)
    expect(html).toContain(`'${THEME_KEY}'`)
    for (const k of Object.keys(BACKGROUNDS)) expect(html).toContain(`'${k}'`)
    // rose là mặc định của CSS nên script không cần
    for (const [k, v] of Object.entries(ACCENTS))
      if (k !== 'rose') expect(html).toContain(`${k}: ['${v.light}', '${v.dark}']`)
    // nền mặc định của script khớp DEFAULT_SETTINGS
    expect(html).toContain(`: '${DEFAULT_SETTINGS.background}'`)
  })
})

describe('intro', () => {
  it('giữ màn tải tới hết hiệu ứng; tải chậm hơn thì vào ngay; giảm chuyển động không chờ', () => {
    expect(introWait(500, false)).toBe(INTRO_MS - 500)
    expect(introWait(INTRO_MS + 900, false)).toBe(0)
    expect(introWait(500, true)).toBe(0)
  })
})
