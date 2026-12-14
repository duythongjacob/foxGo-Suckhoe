/**
 * Tập trung & nghỉ (FM-030, PRD-005) — hàm thuần cho đồng hồ Pomodoro, lấy từ FoxGo Work `lib/pomodoro.ts` (FW-014)
 * và đổi trọng tâm sang NGHỈ (anh 19/11/2026: "đôi khi burnout cũng nên có thời gian"):
 *  - Không gắn "việc" (Mind không có việc) — chỉ ô "Đang nghĩ về…" tùy chọn.
 *  - Nhật ký phút tập trung theo ngày (chỉ trên máy) + giới hạn lành mạnh mỗi ngày → nhắc dừng.
 *  - Gợi ý nghỉ đúng cách (rời màn hình, vận động nhẹ) — BREAK_TIPS.
 * Đồng hồ tính theo MỐC THỜI GIAN (endsAt), không đếm từng giây → không lệch khi tab ngủ; tải lại trang chạy tiếp.
 * Kho trạng thái: app/focusStore.ts. Fox.SứcKhỏe chép nguyên từ FoxGo Mind (PRD-000 mục 3.4). Tài liệu: docs/features/tap-trung.md.
 */
import type { IsoDate } from './types'
import { addDays } from './dates'


export type Phase = 'focus' | 'short' | 'long'

export const PHASE_LABEL: Record<Phase, string> = { focus: 'Tập trung', short: 'Nghỉ ngắn', long: 'Nghỉ dài' }
export const PHASE_EN: Record<Phase, string> = { focus: 'Focus', short: 'Short break', long: 'Long break' }

export interface FocusSettings {
  focus: number
  short: number
  long: number
  /** Số phiên tập trung trước một lần nghỉ dài */
  rounds: number
  /** Giới hạn lành mạnh mỗi ngày (phút tập trung) — vượt thì nhắc dừng */
  dailyCap: number
  /** Âm báo khi hết giờ */
  sound: boolean
  /** Nhắc nghỉ mắt mỗi 20 phút trong pha tập trung ≥ 30 phút (PRD-004, mặc định tắt) — lib/eyes.ts eyeNudge */
  eyeNudge: boolean
}

export const DEFAULT_FOCUS: FocusSettings = {
  focus: 25,
  short: 5,
  long: 15,
  rounds: 4,
  dailyCap: 240,
  sound: true,
  eyeNudge: false,
}

/**
 * Trạng thái đồng hồ.
 *  - đang chạy: endsAt có, pausedLeft = null
 *  - tạm dừng:  endsAt = null, pausedLeft = số ms còn lại
 *  - nghỉ yên:  cả hai null (chưa bắt đầu / đã xong phiên)
 */
export interface FocusState {
  phase: Phase
  /** "Đang nghĩ về…" — chữ tự do, có thể trống */
  topic: string
  /** Số phiên tập trung đã xong trong chu kỳ hiện tại (0..rounds-1) */
  done: number
  /** Thời lượng phiên hiện tại (phút) — giữ lại để ghi đúng số phút dù đổi cài đặt giữa chừng */
  durationMin: number
  startedAt: number | null
  endsAt: number | null
  pausedLeft: number | null
}

/** Nhật ký phút tập trung theo ngày (chỉ trên máy): { '2026-11-19': 75 } */
export type FocusLog = Record<IsoDate, number>

export const idleState = (s: FocusSettings = DEFAULT_FOCUS): FocusState => ({
  phase: 'focus',
  topic: '',
  done: 0,
  durationMin: s.focus,
  startedAt: null,
  endsAt: null,
  pausedLeft: null,
})

export const isRunning = (p: FocusState) => p.endsAt !== null
export const isPaused = (p: FocusState) => p.pausedLeft !== null
export const isActive = (p: FocusState) => isRunning(p) || isPaused(p)

/** Số ms còn lại (≥ 0). */
export function leftMs(p: FocusState, now: number): number {
  if (p.endsAt !== null) return Math.max(0, p.endsAt - now)
  if (p.pausedLeft !== null) return p.pausedLeft
  return p.durationMin * 60_000
}

/** Tiến độ phiên 0..1 */
export const progress = (p: FocusState, now: number) =>
  p.durationMin > 0 ? 1 - leftMs(p, now) / (p.durationMin * 60_000) : 0

/** 1500000 → "25:00" */
export function mmss(ms: number): string {
  const s = Math.ceil(ms / 1000)
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

export function start(p: FocusState, now: number): FocusState {
  const ms = p.pausedLeft ?? p.durationMin * 60_000
  return { ...p, startedAt: p.startedAt ?? now, endsAt: now + ms, pausedLeft: null }
}

export const pause = (p: FocusState, now: number): FocusState =>
  p.endsAt === null ? p : { ...p, endsAt: null, pausedLeft: leftMs(p, now) }

/** Chọn pha (bấm Tập trung / Nghỉ ngắn / Nghỉ dài) — dừng phiên đang chạy, không ghi. */
export const choosePhase = (p: FocusState, phase: Phase, s: FocusSettings): FocusState => ({
  ...p,
  phase,
  durationMin: s[phase],
  startedAt: null,
  endsAt: null,
  pausedLeft: null,
})

/** Pha kế tiếp sau khi xong (hoặc bỏ qua) pha hiện tại. Sau `rounds` phiên tập trung → nghỉ dài. */
export function nextAfter(p: FocusState, s: FocusSettings): FocusState {
  if (p.phase === 'focus') {
    const done = p.done + 1
    const phase: Phase = done >= s.rounds ? 'long' : 'short'
    return { ...choosePhase(p, phase, s), done: done >= s.rounds ? 0 : done }
  }
  return choosePhase(p, 'focus', s)
}

/**
 * Hết giờ? → số phút tập trung cần ghi (0 với pha nghỉ) + trạng thái kế tiếp (chưa tự chạy — chờ người dùng bấm, tránh
 * đếm khi người dùng đã rời máy). Chưa hết giờ → null.
 */
export function finishIfDue(
  p: FocusState,
  now: number,
  s: FocusSettings,
): { minutes: number; next: FocusState } | null {
  if (p.endsAt === null || now < p.endsAt) return null
  return { minutes: p.phase === 'focus' ? p.durationMin : 0, next: nextAfter(p, s) }
}

/** Cộng phút vào ngày `date` và chỉ giữ 60 ngày gần nhất (nhật ký trên máy không phình mãi). */
export function addMinutes(log: FocusLog, date: IsoDate, min: number): FocusLog {
  const next: FocusLog = { ...log, [date]: (log[date] ?? 0) + min }
  const keep = Object.keys(next).sort().slice(-60)
  return Object.fromEntries(keep.map((k) => [k, next[k]]))
}

/** Phút tập trung `days` ngày gần nhất, cũ → mới (ngày không có = 0). */
export function lastDays(log: FocusLog, today: IsoDate, days = 7): { date: IsoDate; min: number }[] {
  return Array.from({ length: days }, (_, i) => {
    const date = addDays(today, i - days + 1)
    return { date, min: log[date] ?? 0 }
  })
}

/**
 * Mức nghỉ cần nhắc cho hôm nay:
 *  - 'over'  đã vượt giới hạn lành mạnh → khuyên dừng hẳn
 *  - 'near'  còn dưới 1 phiên nữa là chạm giới hạn
 *  - 'ok'
 */
export function capLevel(todayMin: number, s: FocusSettings): 'ok' | 'near' | 'over' {
  if (todayMin >= s.dailyCap) return 'over'
  if (todayMin + s.focus > s.dailyCap) return 'near'
  return 'ok'
}

/** "75" → "1 giờ 15 phút"; "40" → "40 phút" */
export function hm(min: number): string {
  const h = Math.floor(min / 60)
  const m = min % 60
  if (!h) return `${m} phút`
  return m ? `${h} giờ ${m} phút` : `${h} giờ`
}

/**
 * Gợi ý nghỉ đúng cách — rời màn hình và cử động nhẹ giúp hồi sức hơn lướt điện thoại (nghỉ ngắn "micro-break":
 * Albulescu và cs. 2022 — tăng sảng khoái, giảm mệt; hiệu quả với năng suất nhỏ hơn). Không ép làm gì cả.
 */
export const BREAK_TIPS: readonly { title: string; text: string; long?: boolean }[] = [
  { title: 'Rời màn hình', text: 'Đứng dậy, nhìn ra xa (cửa sổ, cuối phòng) chừng 20 giây cho mắt nghỉ.' },
  { title: 'Uống nước', text: 'Rót một cốc nước — vừa đi lại vừa đủ để não "xả" một nhịp.' },
  { title: 'Vươn vai', text: 'Duỗi cổ, vai, lưng chậm rãi vài lần. Không cần bài tập, chỉ cần cử động.' },
  { title: 'Thở chậm', text: 'Hít vào 4 nhịp, thở ra 6 nhịp, lặp 5 lần.' },
  {
    title: 'Đừng lướt điện thoại',
    text: 'Lướt mạng xã hội không phải nghỉ — đầu óc vẫn đang nạp thêm thông tin.',
  },
  {
    title: 'Đi bộ',
    text: 'Đi bộ 10 phút, ra ngoài trời nếu được. Ý tưởng hay tới lúc không cố nghĩ.',
    long: true,
  },
  {
    title: 'Ăn nhẹ, nhắm mắt',
    text: 'Ăn nhẹ hoặc nhắm mắt nghỉ — không phải ngủ, chỉ cần thả lỏng.',
    long: true,
  },
]

/** Gợi ý cho pha nghỉ hiện tại — đổi theo số phiên đã xong để không lặp mãi một câu. */
export function breakTip(phase: Phase, seed: number) {
  const list = phase === 'long' ? BREAK_TIPS : BREAK_TIPS.filter((t) => !t.long)
  return list[Math.abs(Math.floor(seed)) % list.length]
}

/** Chuẩn hóa cài đặt đọc từ localStorage (thiếu / sai → mặc định, giới hạn hợp lý). */
export function cleanSettings(v: unknown): FocusSettings {
  const o = (v ?? {}) as Partial<FocusSettings>
  const n = (x: unknown, d: number, lo: number, hi: number) =>
    typeof x === 'number' && Number.isFinite(x) ? Math.min(hi, Math.max(lo, Math.round(x))) : d
  return {
    focus: n(o.focus, DEFAULT_FOCUS.focus, 5, 90),
    short: n(o.short, DEFAULT_FOCUS.short, 1, 30),
    long: n(o.long, DEFAULT_FOCUS.long, 5, 60),
    rounds: n(o.rounds, DEFAULT_FOCUS.rounds, 2, 8),
    dailyCap: n(o.dailyCap, DEFAULT_FOCUS.dailyCap, 30, 600),
    sound: o.sound !== false,
    eyeNudge: o.eyeNudge === true,
  }
}

/** Chuẩn hóa nhật ký phút đọc từ localStorage (khóa phải là ngày, giá trị là số phút ≥ 0). */
export function cleanLog(v: unknown): FocusLog {
  const out: FocusLog = {}
  if (!v || typeof v !== 'object') return out
  for (const [k, m] of Object.entries(v as Record<string, unknown>))
    if (/^\d{4}-\d{2}-\d{2}$/.test(k) && typeof m === 'number' && Number.isFinite(m) && m >= 0)
      out[k] = Math.round(m)
  return out
}
