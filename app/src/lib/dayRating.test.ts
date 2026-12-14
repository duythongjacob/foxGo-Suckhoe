import { describe, expect, it } from 'vitest'
import { addDays } from './dates'
import {
  choiceIndex,
  choiceValue,
  CRITERIA,
  dayScore,
  journalMood,
  levelLabel,
  ratedCount,
  signed,
  summarize,
  toLevel,
  trend,
  withRating,
} from './dayRating'
import { cleanEntry } from './journal'
import type { IsoDate, JournalEntry } from './types'

const T: IsoDate = '2026-12-14'
const entry = (date: IsoDate, r: Partial<JournalEntry>): JournalEntry => ({ date, updatedAt: 0, ...r })
const all = (v: number) => ({ dayMood: v, dayEnergy: v, daySleep: v, dayStress: 11 - v })

describe('điểm ngày', () => {
  it('trung bình 4 tiêu chí, căng thẳng tính ngược', () => {
    // 7, 5, 8, căng 3 → 8  ⇒ (7+5+8+8)/4 = 7
    expect(dayScore(entry(T, { dayMood: 7, dayEnergy: 5, daySleep: 8, dayStress: 3 }))).toBe(7)
    expect(dayScore(entry(T, { dayStress: 10 }))).toBe(1)
    expect(dayScore(entry(T, { dayMood: 6, dayEnergy: 7 }))).toBe(6.5)
    expect(dayScore(entry(T, {}))).toBeNull()
    expect(dayScore(entry(T, { dayMood: 0, dayEnergy: 11 }))).toBeNull()
    expect(ratedCount(entry(T, { dayMood: 6, dayEnergy: 7 }))).toBe(2)
  })

  it('chấm bằng chữ: lựa chọn tệ → tốt quy ra 2/4/6/8/10, căng thẳng lưu ngược; điểm cũ hiện ở lựa chọn gần nhất', () => {
    const [mood, , , stress] = CRITERIA
    expect([0, 1, 2, 3, 4].map((i) => choiceValue(mood, i))).toEqual([2, 4, 6, 8, 10])
    expect([0, 1, 2, 3, 4].map((i) => choiceValue(stress, i))).toEqual([9, 7, 5, 3, 1])
    expect(dayScore({ dayMood: choiceValue(mood, 4), dayStress: choiceValue(stress, 4) })).toBe(10)
    expect(choiceIndex(mood, 7)).toBe(3) // 7 → Tốt → "Vui"
    expect(choiceIndex(stress, 9)).toBe(0) // rất căng
    expect(choiceIndex(mood, undefined)).toBeNull()
    for (const c of CRITERIA) for (let i = 0; i < 5; i++) expect(choiceIndex(c, choiceValue(c, i))).toBe(i)
  })

  it('quy đổi 5 mức: 1–2 · 3–4 · 5–6 · 7–8 · 9–10, điểm lẻ làm tròn trước', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(toLevel)).toEqual([1, 1, 2, 2, 3, 3, 4, 4, 5, 5])
    expect(toLevel(7.3)).toBe(4)
    expect(toLevel(8.5)).toBe(5)
    expect(levelLabel(4.4)).toBe('Chưa tốt')
  })

  it('tâm trạng Nhật ký: chọn tay thắng, chưa chọn → tự tính từ điểm ngày', () => {
    expect(journalMood(entry(T, { mood: 2, ...all(9) }))).toEqual({ v: 2, auto: false })
    expect(journalMood(entry(T, all(9)))).toEqual({ v: 5, auto: true })
    expect(journalMood(entry(T, {}))).toBeNull()
  })

  it('gộp điểm vào Nhật ký giữ các ô khác, bỏ chấm thì xóa trường; cleanEntry giữ số nguyên 1–10', () => {
    const e = entry(T, { waterCups: 6, dayMood: 5 })
    const n = withRating(e, T, { dayEnergy: 8, dayMood: undefined })
    expect(n).toMatchObject({ waterCups: 6, dayEnergy: 8 })
    expect('dayMood' in n).toBe(false)
    const c = cleanEntry({ date: T, dayMood: 7, dayEnergy: 7.5, daySleep: 11, dayStress: 1 }, 1)
    expect(c).toEqual({ date: T, updatedAt: 1, dayMood: 7, dayStress: 1 })
  })
})

describe('báo cáo xu hướng', () => {
  const j = new Map<IsoDate, JournalEntry>()
  // kỳ này (7 ngày tới T): 8,8,8 ; kỳ trước: 6,6
  ;[0, 1, 2].forEach((i) => j.set(addDays(T, -i), entry(addDays(T, -i), all(8))))
  ;[8, 9].forEach((i) => j.set(addDays(T, -i), entry(addDays(T, -i), all(6))))
  j.set(addDays(T, -4), entry(addDays(T, -4), all(3)))

  it('tổng hợp: trung bình, so kỳ trước, số ngày chấm, cao / thấp nhất, phân bố mức', () => {
    const s = summarize(j, T, 7)
    expect(s.avg).toBe(6.8) // (8+8+8+3)/4 = 6,75 → 6,8
    expect(s.prevAvg).toBe(6)
    expect(s.delta).toBe(0.8)
    expect(s.rated).toBe(4)
    expect(s.best).toEqual({ date: T, score: 8 })
    expect(s.worst).toEqual({ date: addDays(T, -4), score: 3 })
    expect(s.levels).toEqual([0, 1, 0, 3, 0])
    const stress = s.criteria.find((c) => c.key === 'dayStress')!
    expect(stress.avg).toBe(4.3) // giữ chiều gốc: (3+3+3+8)/4
    expect(stress.values.length).toBe(7)
  })

  it('kỳ trước trống → không có chênh lệch', () => {
    const s = summarize(new Map([[T, entry(T, all(7))]]), T, 30)
    expect(s.delta).toBeNull()
    expect(s.rated).toBe(1)
  })

  it('chuỗi điểm + trung bình trượt 7 ngày cần ≥ 3 ngày có chấm', () => {
    const t = trend(j, T, 7)
    expect(t.length).toBe(7)
    expect(t.at(-1)).toEqual({ date: T, score: 8, ma7: 6.8 })
    expect(t[0].ma7).toBeNull() // cửa sổ T−12…T−6: chỉ 2 ngày (6, 6)
  })

  it('dấu kiểu Việt', () => {
    expect(signed(0.6)).toBe('+0,6')
    expect(signed(-1.25)).toBe('−1,3')
    expect(signed(0)).toBe('0')
    expect(signed(2)).toBe('+2')
  })
})
