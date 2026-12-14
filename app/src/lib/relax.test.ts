/** Bài giảm stress (PRD-002) — chương trình thả lỏng cơ / quét cơ thể, mức căng thẳng */
import { describe, expect, it } from 'vitest'
import {
  CALM_PROGRAM,
  cleanStress,
  GROUNDING,
  PMR_GROUPS,
  PMR_RELEASE_SEC,
  PMR_TENSE_SEC,
  pmrProgram,
  SCAN_REGIONS,
  scanProgram,
  stressDrops,
} from './relax'
import { exerciseName } from './exercises'
import { stateAt, totalSec } from './rhythm'
import type { Session } from './types'

describe('Bình tĩnh', () => {
  it('thở hộp 4-4-4-4 × 8 vòng = 2 phút', () => {
    expect(totalSec(CALM_PROGRAM)).toBe(128)
  })
})

describe('thả lỏng cơ tiến dần', () => {
  const p = pmrProgram()
  it('12 nhóm, mỗi nhóm chuẩn bị · siết 5 · thả 15, có mở & kết', () => {
    expect(PMR_GROUPS).toHaveLength(12)
    expect(p.phases).toHaveLength(1 + 12 * 3 + 1)
    expect(p.phases.filter((x) => x.kind === 'squeeze').every((x) => x.sec === PMR_TENSE_SEC)).toBe(true)
    expect(p.phases.filter((x) => x.kind === 'release').every((x) => x.sec === PMR_RELEASE_SEC)).toBe(true)
  })
  it('mỗi pha có vùng + lời nhắc; tổng 5–8 phút', () => {
    expect(p.regions).toHaveLength(p.phases.length)
    expect(p.cues).toHaveLength(p.phases.length)
    expect(totalSec(p)).toBeGreaterThanOrEqual(300)
    expect(totalSec(p)).toBeLessThanOrEqual(480)
  })
  it('thứ tự từ bàn chân lên trán', () => {
    expect(PMR_GROUPS[0].id).toBe('feet')
    expect(PMR_GROUPS.at(-1)?.id).toBe('forehead')
    // pha siết đầu tiên sáng đúng bàn chân
    expect(p.regions[2]).toEqual(['feet'])
    expect(p.phases[2].label).toBe('Siết bàn chân')
  })
})

describe('quét cơ thể', () => {
  it.each([5, 10])('%i phút: 10 vùng chia đều, tổng đúng', (min) => {
    const p = scanProgram(min)
    expect(p.phases).toHaveLength(SCAN_REGIONS.length)
    expect(totalSec(p)).toBe(min * 60)
    expect(stateAt(p, 0).phase.label).toBe('Đỉnh đầu')
  })
})

describe('5-4-3-2-1', () => {
  it('5 bước, đếm lùi 5 → 1', () => {
    expect(GROUNDING.map((g) => g.n)).toEqual([5, 4, 3, 2, 1])
  })
})

describe('mức căng thẳng', () => {
  it('chỉ nhận số nguyên 1–5', () => {
    expect(cleanStress(3)).toBe(3)
    expect([0, 6, 2.5, '3', null, undefined].map(cleanStress)).toEqual([
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
    ])
  })
  const s = (exercise: string, b?: number, a?: number): Session => ({
    id: Math.random().toString(36),
    date: '2026-12-14',
    kind: 'meditate',
    exercise,
    startedAt: 0,
    durationSec: 300,
    done: true,
    stressBefore: b,
    stressAfter: a,
  })
  it('trung bình theo bài, cần ≥ 3 phiên có cả trước & sau', () => {
    const m = stressDrops([s('pmr', 4, 2), s('pmr', 5, 3), s('pmr', 3, 2), s('pmr', 4), s('scan5', 4, 1), s('scan5', 3, 2)])
    expect(m.get('pmr')).toEqual({ n: 3, before: 4, after: 2.3 })
    expect(m.has('scan5')).toBe(false)
  })
  it('tên bài trong lịch sử', () => {
    expect(exerciseName('meditate', 'calm')).toBe('Bình tĩnh')
    expect(exerciseName('meditate', 'scan10')).toBe('Quét cơ thể 10 phút')
    expect(exerciseName('meditate', 'timer')).toBe('Thiền')
  })
})
