import { describe, expect, it } from 'vitest'
import {
  addMinutes,
  breakTip,
  capLevel,
  cleanLog,
  cleanSettings,
  DEFAULT_FOCUS,
  finishIfDue,
  hm,
  idleState,
  lastDays,
  leftMs,
  mmss,
  nextAfter,
  pause,
  start,
} from './focus'

const S = DEFAULT_FOCUS

describe('đồng hồ', () => {
  it('chạy theo mốc kết thúc, tạm dừng giữ số còn lại', () => {
    const p = start(idleState(S), 1000)
    expect(p.endsAt).toBe(1000 + 25 * 60_000)
    expect(leftMs(p, 61_000)).toBe(25 * 60_000 - 60_000)
    const q = pause(p, 61_000)
    expect(q.endsAt).toBeNull()
    expect(q.pausedLeft).toBe(24 * 60_000)
    const r = start(q, 500_000)
    expect(r.endsAt).toBe(500_000 + 24 * 60_000)
    expect(r.startedAt).toBe(1000)
  })

  it('mmss', () => {
    expect(mmss(25 * 60_000)).toBe('25:00')
    expect(mmss(61_500)).toBe('01:02')
  })

  it('hết giờ tập trung → ghi phút, sang nghỉ ngắn chưa chạy', () => {
    const p = start(idleState(S), 0)
    expect(finishIfDue(p, 1000, S)).toBeNull()
    const r = finishIfDue(p, 25 * 60_000, S)!
    expect(r.minutes).toBe(25)
    expect(r.next.phase).toBe('short')
    expect(r.next.endsAt).toBeNull()
    expect(r.next.done).toBe(1)
  })

  it('nghỉ không ghi phút', () => {
    const p = start({ ...idleState(S), phase: 'short', durationMin: 5 }, 0)
    const r = finishIfDue(p, 5 * 60_000, S)!
    expect(r.minutes).toBe(0)
    expect(r.next.phase).toBe('focus')
  })

  it('sau 4 phiên → nghỉ dài, đếm lại từ 0', () => {
    const p = { ...idleState(S), done: 3 }
    const n = nextAfter(p, S)
    expect(n.phase).toBe('long')
    expect(n.durationMin).toBe(15)
    expect(n.done).toBe(0)
  })
})

describe('nhật ký phút & giới hạn', () => {
  it('cộng dồn theo ngày, giữ 60 ngày gần nhất', () => {
    let log = addMinutes({}, '2026-11-19', 25)
    log = addMinutes(log, '2026-11-19', 25)
    expect(log['2026-11-19']).toBe(50)
    const big: Record<string, number> = {}
    for (let i = 1; i <= 70; i++) big[`2026-01-${String(i).padStart(2, '0')}`] = 1
    expect(Object.keys(addMinutes(big, '2026-12-31', 1))).toHaveLength(60)
  })

  it('7 ngày gần nhất, ngày trống = 0', () => {
    const d = lastDays({ '2026-11-19': 30, '2026-11-17': 10 }, '2026-11-19')
    expect(d).toHaveLength(7)
    expect(d[6]).toEqual({ date: '2026-11-19', min: 30 })
    expect(d[4]).toEqual({ date: '2026-11-17', min: 10 })
    expect(d[0].min).toBe(0)
  })

  it('giới hạn lành mạnh', () => {
    expect(capLevel(100, S)).toBe('ok')
    expect(capLevel(230, S)).toBe('near')
    expect(capLevel(240, S)).toBe('over')
  })

  it('hm', () => {
    expect(hm(40)).toBe('40 phút')
    expect(hm(60)).toBe('1 giờ')
    expect(hm(75)).toBe('1 giờ 15 phút')
  })

  it('gợi ý nghỉ dài có thể là việc lâu, nghỉ ngắn thì không', () => {
    for (let i = 0; i < 10; i++) expect(breakTip('short', i).long).toBeFalsy()
  })
})

describe('làm sạch dữ liệu trên máy', () => {
  it('cài đặt hỏng → mặc định / kẹp giới hạn', () => {
    expect(cleanSettings(null)).toEqual(S)
    const c = cleanSettings({ focus: 500, short: 'x', dailyCap: 5, sound: false })
    expect(c.focus).toBe(90)
    expect(c.short).toBe(5)
    expect(c.dailyCap).toBe(30)
    expect(c.sound).toBe(false)
  })

  it('nhật ký: bỏ khóa không phải ngày / giá trị âm', () => {
    expect(cleanLog({ '2026-11-19': 30, x: 5, '2026-11-18': -1, '2026-11-17': 'a' })).toEqual({
      '2026-11-19': 30,
    })
  })
})
