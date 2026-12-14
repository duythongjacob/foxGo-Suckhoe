import { describe, expect, it } from 'vitest'
import {
  cleanWater,
  DEFAULT_WATER,
  drink,
  dueWater,
  inHours,
  initRemind,
  later,
  MAX_CUPS,
  nextRemindAt,
  planSummary,
  undrink,
  volumeText,
  waterPlan,
} from './water'
import { cleanEntry } from './journal'

const D = '2026-12-14'
/** 14/12/2026 lúc hh:mm giờ máy */
const at = (h: number, m = 0) => new Date(2026, 11, 14, h, m).getTime()

describe('cài đặt', () => {
  it('hỏng / thiếu → mặc định, kẹp giới hạn', () => {
    expect(cleanWater(null)).toEqual(DEFAULT_WATER)
    const c = cleanWater({ every: 5, cupMl: 5000, goalCups: 0, start: '7h', on: false })
    expect(c).toMatchObject({ every: 15, cupMl: 1000, goalCups: 1, start: '07:00', on: false })
  })

  it('giờ thức, kể cả qua nửa đêm', () => {
    expect(inHours(DEFAULT_WATER, new Date(at(6, 59)))).toBe(false)
    expect(inHours(DEFAULT_WATER, new Date(at(7)))).toBe(true)
    expect(inHours(DEFAULT_WATER, new Date(at(21)))).toBe(false)
    expect(inHours({ start: '20:00', end: '02:00' }, new Date(at(1)))).toBe(true)
  })
})

describe('uống / bớt ly', () => {
  it('uống giữ các ô Nhật ký khác, cộng ly + giờ', () => {
    const e = drink({ date: D, weightKg: 68, waterCups: 2 }, D, at(9))
    expect(e).toMatchObject({ weightKg: 68, waterCups: 3, waterAt: [at(9)] })
    expect(drink(undefined, D, at(9))).toMatchObject({ date: D, waterCups: 1 })
    expect(drink({ date: D, waterCups: MAX_CUPS }, D, at(9)).waterCups).toBe(MAX_CUPS)
  })

  it('bớt ly bỏ giờ gần nhất; hết giờ thì xóa trường; 0 ly giữ nguyên', () => {
    const e = undrink({ date: D, waterCups: 3, waterAt: [at(10), at(8)] }, D)
    expect(e).toMatchObject({ waterCups: 2, waterAt: [at(8)] })
    const f = undrink({ date: D, waterCups: 1, waterAt: [at(8)] }, D)
    expect(f.waterCups).toBe(0)
    expect('waterAt' in f).toBe(false)
    expect(undrink({ date: D }, D).waterCups).toBeUndefined()
  })

  it('cleanEntry giữ giờ hợp lệ, tối đa 30, không nhiều hơn số ly', () => {
    const c = cleanEntry({ date: D, waterCups: 2, waterAt: [at(8), at(9), at(10), -1] as number[] }, 1)
    expect(c.waterAt).toEqual([at(9), at(10)])
    expect(cleanEntry({ date: D, waterAt: [at(8)] }, 1).waterAt).toBeUndefined()
  })
})

describe('nhắc', () => {
  const st = initRemind(at(8))
  it('đủ chu kỳ trong giờ thức → nhắc', () => {
    expect(dueWater(st, DEFAULT_WATER, at(8, 59), false, 0)).toBe(false)
    expect(dueWater(st, DEFAULT_WATER, at(9), false, 0)).toBe(true)
  })
  it('không nhắc: đang tập trung, đủ mục tiêu, tạm tắt, tắt, ngoài giờ', () => {
    expect(dueWater(st, DEFAULT_WATER, at(9), true, 0)).toBe(false)
    expect(dueWater(st, DEFAULT_WATER, at(9), false, 8)).toBe(false)
    expect(dueWater({ ...st, snoozeUntil: at(10) }, DEFAULT_WATER, at(9), false, 0)).toBe(false)
    expect(dueWater(st, { ...DEFAULT_WATER, on: false }, at(9), false, 0)).toBe(false)
    expect(dueWater(initRemind(at(20)), DEFAULT_WATER, at(22), false, 0)).toBe(false)
  })
  it('để sau 10 phút → đến hạn sau 10 phút; giờ nhắc tới', () => {
    const l = later(st, DEFAULT_WATER, at(9), 10)
    expect(dueWater(l, DEFAULT_WATER, at(9, 9), false, 0)).toBe(false)
    expect(dueWater(l, DEFAULT_WATER, at(9, 10), false, 0)).toBe(true)
    expect(nextRemindAt(st, DEFAULT_WATER, 0)).toBe(at(9))
    expect(nextRemindAt(st, DEFAULT_WATER, 8)).toBeNull()
    expect(nextRemindAt({ ...st, snoozeUntil: at(11) }, DEFAULT_WATER, 0)).toBe(at(11))
  })
})

describe('lịch gợi ý', () => {
  it('8 ly chia đều 07:30–20:00, đánh dấu đã uống / chậm / tiếp theo', () => {
    const p = waterPlan(DEFAULT_WATER, 1, 10 * 60)
    expect(p.length).toBe(8)
    expect(p[0].time).toBe('07:30')
    expect(p.at(-1)!.time).toBe('20:00')
    expect(p.map((s) => s.state).slice(0, 4)).toEqual(['done', 'due', 'next', 'later'])
    expect(planSummary(p)).toEqual({ behind: 1, next: p[1].time })
    expect(planSummary(waterPlan(DEFAULT_WATER, 8, 22 * 60))).toEqual({ behind: 0, next: null })
  })
  it('dung tích', () => {
    expect(volumeText(750)).toBe('750 ml')
    expect(volumeText(2000)).toBe('2 lít')
    expect(volumeText(1750)).toBe('1,8 lít')
  })
})
