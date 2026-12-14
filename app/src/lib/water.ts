/**
 * Uống nước (PRD-006, chép cách làm FoxGo Work FW-021 `lib/wellness.ts`, chỉnh cho app sức khỏe) — hàm thuần, có test:
 *  - Số ly của ngày = ô `waterCups` của Nhật ký (dùng chung, đồng bộ Firestore); giờ từng ly ở `waterAt` (ms, ≤ 30).
 *  - Nhắc theo chu kỳ trong GIỜ THỨC (mặc định 07:00–21:00, mọi ngày — khác Work là giờ làm T2–T6); không nhắc khi
 *    đang trong phiên tập trung (đợi giờ nghỉ), đang tạm tắt, hoặc đã đủ mục tiêu.
 *  - Lịch gợi ý: chia đều số ly mục tiêu trong giờ thức → "Ly tiếp theo khoảng HH:mm", báo chậm N ly.
 * Mục tiêu mặc định 8 ly × 250 ml ≈ 2 lít — mức phổ biến cho người trưởng thành khỏe mạnh; người có bệnh tim / thận
 * hoặc được bác sĩ dặn hạn chế nước thì theo bác sĩ (ghi ở popup). Tài liệu: docs/features/uong-nuoc.md.
 */
import type { IsoDate, JournalEntry } from './types'

export interface WaterSettings {
  /** Bật nhắc */
  on: boolean
  /** Chu kỳ nhắc (phút) 15–180 */
  every: number
  /** Dung tích một ly (ml) */
  cupMl: number
  /** Mục tiêu ly / ngày */
  goalCups: number
  /** Giờ thức 'HH:mm' — chỉ nhắc trong khoảng này */
  start: string
  end: string
  /** Thông báo của hệ điều hành khi tab đang ẩn */
  notify: boolean
  sound: boolean
}

export const DEFAULT_WATER: WaterSettings = {
  on: true,
  every: 60,
  cupMl: 250,
  goalCups: 8,
  start: '07:00',
  end: '21:00',
  notify: false,
  sound: true,
}

/** Giới hạn khớp firestore.rules (`waterCups` 0–30, `waterAt` ≤ 30 mốc) */
export const MAX_CUPS = 30

const HM = /^([01]\d|2[0-3]):[0-5]\d$/
const clampInt = (v: unknown, lo: number, hi: number, d: number) => {
  const n = Number(v)
  return v !== null && v !== '' && Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n))) : d
}

/** Chuẩn hóa cài đặt đọc từ máy (thiếu / hỏng → mặc định) */
export function cleanWater(v: unknown): WaterSettings {
  const o = (v && typeof v === 'object' ? v : {}) as Partial<Record<keyof WaterSettings, unknown>>
  const d = DEFAULT_WATER
  const bool = (x: unknown, def: boolean) => (typeof x === 'boolean' ? x : def)
  const hm = (x: unknown, def: string) => (typeof x === 'string' && HM.test(x) ? x : def)
  return {
    on: bool(o.on, d.on),
    every: clampInt(o.every, 15, 180, d.every),
    cupMl: clampInt(o.cupMl, 50, 1000, d.cupMl),
    goalCups: clampInt(o.goalCups, 1, 20, d.goalCups),
    start: hm(o.start, d.start),
    end: hm(o.end, d.end),
    notify: bool(o.notify, d.notify),
    sound: bool(o.sound, d.sound),
  }
}

export const toMin = (hm: string) => Number(hm.slice(0, 2)) * 60 + Number(hm.slice(3))
const pad = (n: number) => String(n).padStart(2, '0')
export const hhmm = (m: number) => `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`
/** ms → 'HH:mm' theo giờ máy */
export const clockOf = (ms: number) => {
  const d = new Date(ms)
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** Đang trong giờ thức? Giờ kết thúc ≤ giờ bắt đầu = qua nửa đêm. */
export function inHours(cfg: Pick<WaterSettings, 'start' | 'end'>, d: Date): boolean {
  const m = d.getHours() * 60 + d.getMinutes()
  const a = toMin(cfg.start)
  const b = toMin(cfg.end)
  return a < b ? m >= a && m < b : m >= a || m < b
}

// ---------- ly của ngày ----------

/** Số ly đã uống trong ngày (từ Nhật ký) */
export const cupsOf = (e?: Partial<JournalEntry>) => e?.waterCups ?? 0

/** Giờ các ly (ms, tăng dần) — chỉ những ly bấm qua nút Uống; ly nhập tay ở Nhật ký không có giờ */
export const timesOf = (e?: Partial<JournalEntry>) => [...(e?.waterAt ?? [])].sort((a, b) => a - b)

/** Uống thêm 1 ly lúc `now` → tài liệu Nhật ký mới (giữ các ô khác). Đã chạm giới hạn → giữ nguyên. */
export function drink(
  e: Partial<JournalEntry> | undefined,
  date: IsoDate,
  now: number,
): Partial<JournalEntry> & { date: IsoDate } {
  const cups = cupsOf(e)
  if (cups >= MAX_CUPS) return { ...(e ?? {}), date }
  const at = [...timesOf(e), now].slice(-MAX_CUPS)
  return { ...(e ?? {}), date, waterCups: cups + 1, waterAt: at }
}

/** Bớt 1 ly (bấm nhầm): bỏ giờ của ly gần nhất. 0 ly → giữ nguyên. */
export function undrink(
  e: Partial<JournalEntry> | undefined,
  date: IsoDate,
): Partial<JournalEntry> & { date: IsoDate } {
  const cups = cupsOf(e)
  if (cups <= 0) return { ...(e ?? {}), date }
  const next: Partial<JournalEntry> & { date: IsoDate } = { ...(e ?? {}), date, waterCups: cups - 1 }
  // bấm nhầm = ly vừa bấm → bỏ giờ gần nhất; số giờ không bao giờ nhiều hơn số ly
  const at = timesOf(e)
    .slice(0, -1)
    .slice(0, cups - 1)
  if (at.length) next.waterAt = at
  else delete next.waterAt
  return next
}

// ---------- nhắc ----------

export interface WaterRemind {
  /** Lần gần nhất đã uống HOẶC đã được nhắc (ms) — mốc của chu kỳ tiếp theo */
  last: number
  /** Tạm tắt nhắc tới lúc này (ms) */
  snoozeUntil: number
}

export const initRemind = (now: number): WaterRemind => ({ last: now, snoozeUntil: 0 })

/**
 * Tới giờ nhắc uống nước chưa? Không nhắc khi: tắt, đang tạm tắt, ngoài giờ thức, đang tập trung (đợi giờ nghỉ),
 * đã đủ mục tiêu hôm nay, hoặc chưa đủ một chu kỳ từ lần uống / nhắc gần nhất.
 */
export function dueWater(
  st: WaterRemind,
  cfg: WaterSettings,
  now: number,
  focusing: boolean,
  cups: number,
): boolean {
  if (!cfg.on || focusing || now < st.snoozeUntil || cups >= cfg.goalCups) return false
  if (!inHours(cfg, new Date(now))) return false
  return now - st.last >= cfg.every * 60_000
}

/** "Để sau N phút" → đến hạn lại sau N phút */
export const later = (st: WaterRemind, cfg: WaterSettings, now: number, min: number): WaterRemind => ({
  ...st,
  last: now - Math.max(0, cfg.every - min) * 60_000,
})

/** Lúc nhắc tới (ms), null khi tắt / đủ mục tiêu */
export function nextRemindAt(st: WaterRemind, cfg: WaterSettings, cups: number): number | null {
  if (!cfg.on || cups >= cfg.goalCups) return null
  return Math.max(st.last + cfg.every * 60_000, st.snoozeUntil)
}

// ---------- lịch gợi ý ----------

export interface WaterSlot {
  /** Phút trong ngày */
  min: number
  time: string
  /** done: đã uống đủ tới mốc · due: đã qua giờ mà chưa uống · next: mốc kế tiếp · later: còn sau */
  state: 'done' | 'due' | 'next' | 'later'
}

/**
 * Lịch uống gợi ý: chia đều `goalCups` ly từ 30 phút sau giờ dậy tới 1 giờ trước giờ ngủ (bớt đi tiểu đêm), mốc tròn
 * 5 phút. `cupsDone` ly đầu = đã uống; mốc đã qua giờ chưa uống = 'due'; mốc chưa tới đầu tiên = 'next'.
 */
export function waterPlan(
  cfg: Pick<WaterSettings, 'start' | 'end' | 'goalCups'>,
  cupsDone: number,
  nowMin: number,
) {
  const n = Math.max(1, Math.min(20, Math.round(cfg.goalCups)))
  let a = toMin(cfg.start)
  let b = toMin(cfg.end)
  if (b <= a) b += 24 * 60
  if (b - a > 180) {
    a += 30
    b -= 60
  }
  const step = n > 1 ? (b - a) / (n - 1) : 0
  const done = Math.floor(cupsDone)
  let nextSet = false
  return Array.from({ length: n }, (_, i): WaterSlot => {
    const m = Math.round((a + step * i) / 5) * 5
    let state: WaterSlot['state'] = 'later'
    if (i < done) state = 'done'
    else if (m <= nowMin) state = 'due'
    else if (!nextSet) {
      state = 'next'
      nextSet = true
    }
    return { min: m, time: hhmm(m % (24 * 60)), state }
  })
}

/** Tóm tắt lịch: số ly đang chậm + giờ ly tiếp theo (null khi đã đủ / hết mốc) */
export function planSummary(slots: WaterSlot[]): { behind: number; next: string | null } {
  const behind = slots.filter((s) => s.state === 'due').length
  const nx = slots.find((s) => s.state === 'next' || s.state === 'due')
  return { behind, next: nx ? nx.time : null }
}

/** "1,5 lít" / "750 ml" */
export function volumeText(ml: number): string {
  return ml >= 1000 ? `${(Math.round(ml / 100) / 10).toString().replace('.', ',')} lít` : `${ml} ml`
}
