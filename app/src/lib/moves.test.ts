/** Test thư viện Vận động (PRD-001): dữ liệu động tác hợp lệ, hình không méo, buổi tập dựng đúng bước. */
import { describe, expect, it } from 'vitest'
import { exerciseName } from './exercises'
import { BONE, doseLabel, findMove, joints, MOVES, placeMove, type Pt } from './moves'
import { nextWork, ROUTINES, routineSteps, singleSteps, stepsSec, workDone } from './routines'
import { goalProgress, totalsByDay, DEFAULT_GOALS } from './sessions'
import type { Session } from './types'

const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1])

describe('moves', () => {
  it('24 động tác, mã không trùng, đủ chữ hướng dẫn', () => {
    expect(MOVES.length).toBe(24)
    expect(new Set(MOVES.map((m) => m.id)).size).toBe(MOVES.length)
    for (const m of MOVES) {
      expect(m.how).toHaveLength(3)
      expect(m.wrong).toHaveLength(2)
      expect(m.dose).toBeGreaterThan(0)
    }
    for (const g of ['abs', 'legs', 'stretch']) expect(MOVES.filter((m) => m.group === g).length).toBe(8)
  })

  it('độ dài xương không đổi giữa hai tư thế (hình không méo)', () => {
    for (const m of MOVES)
      for (const p of [m.a, m.b]) {
        const j = joints(p, false)
        expect(dist(j.H, j.S), m.id).toBeCloseTo(BONE.torso, 5)
        expect(dist(j.H, j.K), m.id).toBeCloseTo(BONE.thigh, 5)
        expect(dist(j.K, j.A), m.id).toBeCloseTo(BONE.shin, 5)
        expect(dist(j.S, j.E), m.id).toBeCloseTo(BONE.upper, 5)
        expect(dist(j.E, j.W), m.id).toBeCloseTo(BONE.fore, 5)
      }
  })

  it('đặt hình: hai tư thế cùng số điểm, chạm sàn, khớp neo đứng yên, nằm trong khung', () => {
    for (const m of MOVES) {
      const p = placeMove(m)
      for (const k of ['farLeg', 'farArm', 'torso', 'neck', 'nearLeg', 'nearArm'] as const)
        expect(p.a[k].length, `${m.id} ${k}`).toBe(p.b[k].length)
      p.a.accent.forEach((x, i) => expect(x.pts.length).toBe(p.b.accent[i].pts.length))
      const [x0, y0, w, h] = p.viewBox
      for (const f of [p.a, p.b])
        for (const pt of [...f.nearLeg, ...f.nearArm, ...f.farLeg, ...f.farArm, f.head]) {
          expect(pt[0], m.id).toBeGreaterThanOrEqual(x0)
          expect(pt[0], m.id).toBeLessThanOrEqual(x0 + w)
          expect(pt[1], m.id).toBeGreaterThanOrEqual(y0)
          expect(pt[1], m.id).toBeLessThanOrEqual(y0 + h)
        }
      expect(w / h).toBeGreaterThanOrEqual(1.49)
    }
  })

  it('chữ liều', () => {
    expect(doseLabel(findMove('crunch')!)).toBe('12 lần × 3 hiệp')
    expect(doseLabel(findMove('side-plank')!)).toBe('Giữ 20 giây mỗi bên × 2 hiệp')
    expect(doseLabel(findMove('cat-cow')!)).toBe('Giữ 40 giây')
  })
})

describe('routines', () => {
  it('mọi buổi chỉ dùng động tác có thật', () => {
    for (const r of ROUTINES) for (const id of r.moves) expect(findMove(id), `${r.id}: ${id}`).toBeDefined()
  })

  it('Cơ bụng 7 phút mức Vừa: chuẩn bị + 7 × 40 giây, 6 lần nghỉ 20 giây', () => {
    const s = routineSteps(ROUTINES[0], 'normal')
    expect(s.filter((x) => x.kind === 'work')).toHaveLength(7)
    expect(s.filter((x) => x.kind === 'rest')).toHaveLength(6)
    expect(s.at(-1)?.kind).toBe('work')
    expect(stepsSec(s)).toBe(5 + 7 * 40 + 6 * 20)
    // giờ nghỉ báo đúng động tác kế
    expect(s[2].kind).toBe('rest')
    expect(s[2].moveId).toBe('plank')
    expect(nextWork(s, 2)?.moveId).toBe('plank')
    expect(workDone(s, 3)).toBe(1)
  })

  it('tập lẻ: bài tính lần chờ bấm Xong, bài giữ đếm giờ (hai bên cộng gộp)', () => {
    const c = singleSteps(findMove('crunch')!, 'normal')
    expect(c.filter((x) => x.kind === 'work').every((x) => x.sec === undefined && x.reps === 12)).toBe(true)
    const sp = singleSteps(findMove('side-plank')!, 'normal')
    expect(sp.filter((x) => x.kind === 'work').map((x) => x.sec)).toEqual([40, 40])
    expect(singleSteps(findMove('crunch')!, 'easy').filter((x) => x.kind === 'work')).toHaveLength(2)
  })

  it('phiên vận động: tên trong lịch sử, cộng phút vào mục tiêu', () => {
    expect(exerciseName('move', 'abs7')).toBe('Cơ bụng 7 phút')
    expect(exerciseName('move', 'one:squat')).toBe('Squat')
    const s: Session = { id: '1', kind: 'move', exercise: 'abs7', date: '2026-12-14', startedAt: 0, durationSec: 300, done: true }
    const t = totalsByDay([s]).get('2026-12-14')!
    expect(t.moveSec).toBe(300)
    expect(t.active).toBe(true)
    expect(goalProgress(t, DEFAULT_GOALS).moveMin).toBe(0.5)
  })
})
