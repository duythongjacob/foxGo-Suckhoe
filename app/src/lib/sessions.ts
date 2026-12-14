/**
 * Phiên tập → số liệu theo ngày, chuỗi ngày, tiến độ mục tiêu (hàm thuần, có test). Dùng ở trang Hôm nay, Kegel,
 * Thở & Thiền và Lịch sử. Tài liệu: docs/features/hom-nay.md.
 *
 * Chuỗi ngày (PRD-000 câu hỏi 4, mặc định anh duyệt 14/12/2026): ngày có ≥ 1 bài HOÀN THÀNH bất kỳ (Kegel đủ hiệp,
 * bài thở đủ vòng, thiền hết giờ, phiên tập trung đủ giờ, buổi vận động chạy hết). Hôm nay chưa tập thì chuỗi vẫn tính tới hôm qua — chưa đứt.
 */
import { addDays } from './dates'
import type { Goals, IsoDate, Session, SessionKind } from './types'

/** Phiên dừng giữa chừng ngắn hơn mức này thì không lưu (bấm nhầm, thử nút) */
export const MIN_SESSION_SEC = 30

export const shouldSave = (durationSec: number, done: boolean) => done || durationSec >= MIN_SESSION_SEC

export const DEFAULT_GOALS: Goals = { kegelSets: 3, calmMin: 10, focusMin: 50, moveMin: 10 }

/** Giới hạn mục tiêu (ô nhập + đọc dữ liệu cũ) */
export const GOAL_LIMITS: Record<keyof Goals, { min: number; max: number; step: number }> = {
  kegelSets: { min: 1, max: 10, step: 1 },
  calmMin: { min: 2, max: 120, step: 1 },
  focusMin: { min: 10, max: 480, step: 5 },
  moveMin: { min: 2, max: 120, step: 1 },
}

/** Mục tiêu đọc từ nơi lưu (thiếu / hỏng → mặc định từng mục, kẹp trong giới hạn). */
export function normalizeGoals(raw: unknown): Goals {
  const r = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
  const pick = (k: keyof Goals) => {
    const v = r[k]
    const { min, max } = GOAL_LIMITS[k]
    return typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : DEFAULT_GOALS[k]
  }
  return { kegelSets: pick('kegelSets'), calmMin: pick('calmMin'), focusMin: pick('focusMin'), moveMin: pick('moveMin') }
}

/** Tổng của một ngày */
export interface DayTotals {
  /** Hiệp Kegel đủ bài */
  kegelSets: number
  /** Giây thở + thiền */
  calmSec: number
  /** Giây tập trung */
  focusSec: number
  /** Giây vận động */
  moveSec: number
  /** Số phiên (mọi loại) */
  sessions: number
  /** Có ≥ 1 bài hoàn thành → tính vào chuỗi ngày */
  active: boolean
}

export const emptyTotals = (): DayTotals => ({
  kegelSets: 0,
  calmSec: 0,
  focusSec: 0,
  moveSec: 0,
  sessions: 0,
  active: false,
})

/** Gom phiên theo ngày */
export function totalsByDay(sessions: readonly Session[]): Map<IsoDate, DayTotals> {
  const out = new Map<IsoDate, DayTotals>()
  for (const s of sessions) {
    const t = out.get(s.date) ?? emptyTotals()
    t.sessions++
    if (s.done) t.active = true
    if (s.kind === 'kegel') {
      if (s.done) t.kegelSets++
    } else if (s.kind === 'focus') t.focusSec += s.durationSec
    else if (s.kind === 'move') t.moveSec += s.durationSec
    else t.calmSec += s.durationSec
    out.set(s.date, t)
  }
  return out
}

/** Chuỗi ngày liên tiếp có bài hoàn thành, tính tới hôm nay (hôm nay chưa tập → tính tới hôm qua). */
export function streak(byDay: Map<IsoDate, DayTotals>, today: IsoDate): number {
  let d = byDay.get(today)?.active ? today : addDays(today, -1)
  let n = 0
  while (byDay.get(d)?.active) {
    n++
    d = addDays(d, -1)
  }
  return n
}

/** Tiến độ 0..1 từng mục tiêu trong ngày */
export function goalProgress(t: DayTotals, g: Goals): Record<keyof Goals, number> {
  const f = (v: number, goal: number) => (goal > 0 ? Math.min(1, v / goal) : 0)
  return {
    kegelSets: f(t.kegelSets, g.kegelSets),
    calmMin: f(t.calmSec / 60, g.calmMin),
    focusMin: f(t.focusSec / 60, g.focusMin),
    moveMin: f(t.moveSec / 60, g.moveMin),
  }
}

/** Số hiệp Kegel đủ bài theo từng ngày trong danh sách ngày (biểu đồ 7 ngày) */
export function kegelSeries(byDay: Map<IsoDate, DayTotals>, days: IsoDate[]): number[] {
  return days.map((d) => byDay.get(d)?.kegelSets ?? 0)
}

/** Phút thở + thiền theo ngày */
export function calmSeries(byDay: Map<IsoDate, DayTotals>, days: IsoDate[]): number[] {
  return days.map((d) => Math.round((byDay.get(d)?.calmSec ?? 0) / 60))
}

/** Phút vận động theo ngày */
export function moveSeries(byDay: Map<IsoDate, DayTotals>, days: IsoDate[]): number[] {
  return days.map((d) => Math.round((byDay.get(d)?.moveSec ?? 0) / 60))
}

/** Tổng số phiên đủ bài của một loại */
export const countDone = (sessions: readonly Session[], kind: SessionKind) =>
  sessions.filter((s) => s.kind === kind && s.done).length

/** Mã phiên ngẫu nhiên đủ dài để 2 máy không trùng (không cần bảo mật) */
export const newSessionId = (now: number, rnd = Math.random) =>
  `${now.toString(36)}-${Math.floor(rnd() * 36 ** 6)
    .toString(36)
    .padStart(6, '0')}`

/** "75" giây → "1 phút"; phút làm tròn, < 1 phút → "dưới 1 phút" */
export function minutesText(sec: number): string {
  const m = Math.round(sec / 60)
  if (m < 1) return sec > 0 ? 'dưới 1 phút' : '0 phút'
  const h = Math.floor(m / 60)
  const r = m % 60
  if (!h) return `${m} phút`
  return r ? `${h} giờ ${r} phút` : `${h} giờ`
}
