import { describe, expect, it } from 'vitest'
import {
  addEyeBreak,
  cleanEyesLog,
  countsAsBreak,
  EYE_LONG,
  EYE_QUICK,
  eyeNudge,
  NUDGE_STALE_MS,
} from './eyes'
import { cleanSettings, DEFAULT_FOCUS, idleState, pause, start, type FocusState } from './focus'
import { totalSec } from './rhythm'

const MIN = 60_000
/** Pha tập trung `dur` phút, bắt đầu lúc 0 */
const focus = (dur: number): FocusState => start({ ...idleState(DEFAULT_FOCUS), durationMin: dur }, 0)

describe('bài nghỉ mắt', () => {
  it('bài nhanh 30 giây: nhìn xa 20 → chớp 10', () => {
    expect(totalSec(EYE_QUICK)).toBe(30)
    expect(EYE_QUICK.looks).toEqual(['far', 'blink'])
    expect(EYE_QUICK.phases[0].sec).toBe(20)
  })

  it('bài 2 phút: đủ bước, tư thế và lời nhắc khớp từng pha', () => {
    const t = totalSec(EYE_LONG)
    expect(t).toBeGreaterThanOrEqual(100)
    expect(t).toBeLessThanOrEqual(130)
    expect(EYE_LONG.looks.length).toBe(EYE_LONG.phases.length)
    expect(EYE_LONG.cues.length).toBe(EYE_LONG.phases.length)
    expect(EYE_LONG.looks[0]).toBe('far')
    expect(EYE_LONG.looks.at(-1)).toBe('far')
    expect(EYE_LONG.looks).toContain('closed')
    expect(EYE_LONG.looks.filter((l) => l === 'up').length).toBe(4)
  })

  it('tính một lần khi làm ≥ 15 giây', () => {
    expect(countsAsBreak(14_999)).toBe(false)
    expect(countsAsBreak(15_000)).toBe(true)
  })
})

describe('nhắc giữa phiên', () => {
  it('phiên 50 phút: nhắc ở 20 và 40 phút, mỗi mốc một lần', () => {
    const p = focus(50)
    expect(eyeNudge(p, 19 * MIN, 0)).toEqual({ mark: 0, fire: false })
    expect(eyeNudge(p, 20 * MIN + 1000, 0)).toEqual({ mark: 1, fire: true })
    expect(eyeNudge(p, 25 * MIN, 1)).toEqual({ mark: 1, fire: false })
    expect(eyeNudge(p, 40 * MIN, 1)).toEqual({ mark: 2, fire: true })
  })

  it('phiên 60 phút: không nhắc đúng lúc hết phiên', () => {
    expect(eyeNudge(focus(60), 60 * MIN, 2).fire).toBe(false)
  })

  it('phiên dưới 30 phút, pha nghỉ, tạm dừng → không nhắc', () => {
    expect(eyeNudge(focus(25), 20 * MIN, 0).fire).toBe(false)
    expect(eyeNudge({ ...focus(50), phase: 'short' }, 20 * MIN, 0).fire).toBe(false)
    expect(eyeNudge(pause(focus(50), 20 * MIN), 20 * MIN, 0).fire).toBe(false)
  })

  it('quay lại sau khi tab ẩn lâu: nhận mốc nhưng không dồn lời nhắc', () => {
    const r = eyeNudge(focus(90), 45 * MIN, 0)
    expect(r).toEqual({ mark: 2, fire: false })
    expect(eyeNudge(focus(50), 20 * MIN + NUDGE_STALE_MS + 1, 0).fire).toBe(false)
  })

  it('cài đặt: eyeNudge mặc định tắt, chỉ bật khi đúng true', () => {
    expect(cleanSettings(null).eyeNudge).toBe(false)
    expect(cleanSettings({ eyeNudge: 'yes' }).eyeNudge).toBe(false)
    expect(cleanSettings({ eyeNudge: true }).eyeNudge).toBe(true)
  })
})

describe('đếm số lần', () => {
  it('bỏ khóa sai, cộng theo ngày, giữ 60 ngày', () => {
    expect(cleanEyesLog({ '2026-12-14': 3, x: 1, '2026-12-13': -1 })).toEqual({ '2026-12-14': 3 })
    expect(cleanEyesLog('x')).toEqual({})
    expect(addEyeBreak({ '2026-12-14': 3 }, '2026-12-14')).toEqual({ '2026-12-14': 4 })
    let log = {}
    for (let i = 1; i <= 70; i++)
      log = addEyeBreak(
        log,
        `2026-0${1 + Math.floor((i - 1) / 28)}-${String(((i - 1) % 28) + 1).padStart(2, '0')}`,
      )
    expect(Object.keys(log).length).toBe(60)
  })
})
