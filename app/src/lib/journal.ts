/**
 * Nhật ký sức khỏe — hàm thuần (có test): giờ ngủ, chuẩn hóa ô nhập, chuỗi số cho biểu đồ 7 / 30 ngày.
 * Chỉ hiển thị số liệu anh tự ghi; không chấm điểm, không chẩn đoán. Tài liệu: docs/features/nhat-ky.md.
 */
import type { IsoDate, JournalEntry } from './types'

/** 'HH:mm' hợp lệ? */
export const isTime = (s: unknown): s is string => typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s)

/** Số giờ ngủ từ giờ đi ngủ tới giờ dậy (qua nửa đêm thì cộng 24 giờ). Thiếu / sai → null. Làm tròn 0.1 giờ. */
export function sleepHours(from?: string, to?: string): number | null {
  if (!isTime(from) || !isTime(to)) return null
  const m = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3))
  let d = m(to) - m(from)
  if (d <= 0) d += 24 * 60
  return Math.round((d / 60) * 10) / 10
}

/** Tâm trạng 1–5 → chữ */
export const MOODS: readonly { v: number; label: string }[] = [
  { v: 1, label: 'Tệ' },
  { v: 2, label: 'Hơi mệt' },
  { v: 3, label: 'Bình thường' },
  { v: 4, label: 'Tốt' },
  { v: 5, label: 'Rất tốt' },
]

/** Dọn dữ liệu trước khi lưu: bỏ trường trống / sai, kẹp giá trị (khớp firestore.rules) */
export function cleanEntry(e: Partial<JournalEntry> & { date: IsoDate }, now: number): JournalEntry {
  const out: JournalEntry = { date: e.date, updatedAt: now }
  if (isTime(e.sleepFrom)) out.sleepFrom = e.sleepFrom
  if (isTime(e.sleepTo)) out.sleepTo = e.sleepTo
  const num = (v: unknown, lo: number, hi: number, dp = 0) =>
    typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi ? Math.round(v * 10 ** dp) / 10 ** dp : undefined
  const w = num(e.waterCups, 0, 30)
  if (w !== undefined) out.waterCups = w
  // giờ từng ly (PRD-006): số dương, tăng dần, giữ các ly gần nhất, không nhiều hơn số ly
  if (Array.isArray(e.waterAt) && w) {
    const at = e.waterAt
      .filter((x): x is number => typeof x === 'number' && Number.isFinite(x) && x > 0)
      .sort((a, b) => a - b)
      .slice(-Math.min(30, w))
    if (at.length) out.waterAt = at
  }
  const kg = num(e.weightKg, 20, 300, 1)
  if (kg !== undefined) out.weightKg = kg
  const mood = num(e.mood, 1, 5)
  if (mood !== undefined) out.mood = mood
  // đánh giá ngày (PRD-005): số nguyên 1–10, khớp optInt trong firestore.rules
  for (const k of ['dayMood', 'dayEnergy', 'daySleep', 'dayStress'] as const) {
    const v = e[k]
    if (typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 10) out[k] = v
  }
  const note = typeof e.note === 'string' ? e.note.trim().slice(0, 1000) : ''
  if (note) out.note = note
  return out
}

/** Nhật ký có ghi gì chưa (ngoài ngày + giờ cập nhật) */
export const hasData = (e?: JournalEntry) =>
  !!e && Object.keys(e).some((k) => k !== 'date' && k !== 'updatedAt')

/** Chuỗi giá trị theo ngày cho biểu đồ (thiếu → null) */
export function series(
  journal: Map<IsoDate, JournalEntry>,
  days: IsoDate[],
  pick: (e: JournalEntry) => number | null | undefined,
): (number | null)[] {
  return days.map((d) => {
    const e = journal.get(d)
    const v = e ? pick(e) : null
    return typeof v === 'number' ? v : null
  })
}

/** Trung bình các giá trị có (null bỏ qua); không có → null */
export function average(vals: (number | null)[]): number | null {
  const xs = vals.filter((v): v is number => v !== null)
  return xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : null
}
