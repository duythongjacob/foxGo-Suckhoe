/**
 * Ngày giờ — hàm thuần (chép từ FoxGo Mind `lib/dates.ts`), nhận ngày làm tham số để test được. Ngày lưu dạng
 * 'YYYY-MM-DD' theo giờ máy (phiên tập lúc 23:30 thuộc đúng hôm đó, không lệch sang UTC).
 */
import type { IsoDate } from './types'

const pad = (n: number) => String(n).padStart(2, '0')

/** Date (hoặc mốc ms) → 'YYYY-MM-DD' theo giờ máy. */
export function toIso(d: Date | number): IsoDate {
  const x = typeof d === 'number' ? new Date(d) : d
  return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`
}

/** 'YYYY-MM-DD' → Date lúc 00:00 giờ máy. */
export function fromIso(s: IsoDate): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** Cộng/trừ ngày (đúng qua cuối tháng, cuối năm). */
export function addDays(s: IsoDate, n: number): IsoDate {
  const d = fromIso(s)
  d.setDate(d.getDate() + n)
  return toIso(d)
}

/** `n` ngày gần nhất kết thúc ở `today`, cũ → mới. */
export function lastNDays(today: IsoDate, n: number): IsoDate[] {
  return Array.from({ length: n }, (_, i) => addDays(today, i - n + 1))
}

/** Tên thứ ngắn: CN, T2 … T7 */
export const WEEKDAY = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'] as const
export const weekdayShort = (s: IsoDate) => WEEKDAY[fromIso(s).getDay()]

/** '2026-12-14' → '14/12' */
export const dayMonth = (s: IsoDate) => `${s.slice(8, 10)}/${s.slice(5, 7)}`

/** '2026-12-14' → '14/12/2026' (DESIGN_SYSTEM mục 8) */
export const dateVN = (s: IsoDate) => `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(0, 4)}`
