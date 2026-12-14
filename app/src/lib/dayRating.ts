/**
 * Đánh giá ngày (PRD-005) — hàm thuần, có test:
 *  - 4 tiêu chí chấm 1–10: Tâm trạng · Năng lượng · Giấc ngủ · Căng thẳng (thang ĐẢO: 10 = rất căng → quy về 1).
 *  - Chấm bằng chữ (anh chốt 14/12/2026 — "đơn giản hiệu quả"): mỗi tiêu chí 5 lựa chọn xếp tệ → tốt (`choices`), chọn thứ
 *    i quy ra điểm tốt 2·(i+1) = 2/4/6/8/10 rồi lưu điểm thô 1–10 (`choiceValue`; căng thẳng lưu ngược 9/7/5/3/1).
 *    Điểm cũ chấm số lẻ vẫn tính đúng, hiện ở lựa chọn gần nhất (`choiceIndex`).
 *  - Điểm ngày = trung bình các tiêu chí đã chấm (sau khi đảo), 1 chữ số thập phân.
 *  - Quy đổi 5 mức: 1–2 Rất tệ · 3–4 Chưa tốt · 5–6 Bình thường · 7–8 Tốt · 9–10 Rất tốt (điểm lẻ làm tròn trước).
 *    Mức này cũng là "tâm trạng 1–5" tự tính của Nhật ký khi anh chưa chọn tay.
 *  - Báo cáo xu hướng 7 / 30 / 90 ngày: chuỗi điểm, trung bình trượt 7 ngày, so với kỳ trước, từng tiêu chí, phân bố mức.
 * Chỉ để tự theo dõi — không chẩn đoán, không chữ "trầm cảm / lo âu". Lưu trong tài liệu Nhật ký của ngày
 * (`dayMood`, `dayEnergy`, `daySleep`, `dayStress` — số nguyên 1–10, firestore.rules kiểm). Tài liệu:
 * docs/features/danh-gia-ngay.md.
 */
import { addDays } from './dates'
import type { IsoDate, JournalEntry } from './types'

export type CriterionKey = 'dayMood' | 'dayEnergy' | 'daySleep' | 'dayStress'

export interface Criterion {
  key: CriterionKey
  label: string
  /** Gợi ý hai đầu thang: [1, 10] */
  ends: [string, string]
  /** 5 lựa chọn bằng chữ, xếp tệ → tốt (cả căng thẳng) */
  choices: readonly [string, string, string, string, string]
  /** Thang đảo: điểm cao = xấu (căng thẳng) */
  reverse?: true
}

export const CRITERIA: readonly Criterion[] = [
  {
    key: 'dayMood',
    label: 'Tâm trạng',
    ends: ['Rất buồn', 'Rất vui'],
    choices: ['Rất buồn', 'Buồn', 'Bình thường', 'Vui', 'Tuyệt'],
  },
  {
    key: 'dayEnergy',
    label: 'Năng lượng',
    ends: ['Kiệt sức', 'Tràn đầy'],
    choices: ['Kiệt sức', 'Mệt', 'Bình thường', 'Khỏe', 'Tràn đầy'],
  },
  {
    key: 'daySleep',
    label: 'Giấc ngủ',
    ends: ['Rất tệ', 'Rất ngon'],
    choices: ['Rất tệ', 'Chập chờn', 'Tạm được', 'Ngon', 'Rất ngon'],
  },
  {
    key: 'dayStress',
    label: 'Căng thẳng',
    ends: ['Thư thái', 'Rất căng'],
    choices: ['Rất căng', 'Căng', 'Hơi căng', 'Nhẹ nhàng', 'Thư thái'],
    reverse: true,
  },
]

export const LEVELS = ['Rất tệ', 'Chưa tốt', 'Bình thường', 'Tốt', 'Rất tốt'] as const
export type Level = 1 | 2 | 3 | 4 | 5

/** Điểm 1–10 đã quy về chiều "cao = tốt" */
export const goodScore = (c: Criterion, v: number) => (c.reverse ? 11 - v : v)

/** Lựa chọn thứ i (0–4, tệ → tốt) → điểm thô 1–10 để lưu: điểm tốt 2/4/6/8/10, căng thẳng lưu ngược */
export const choiceValue = (c: Criterion, i: number) => goodScore(c, (Math.min(4, Math.max(0, i)) + 1) * 2)

/** Điểm thô đã lưu → lựa chọn đang hiện (0–4); chưa chấm → null */
export const choiceIndex = (c: Criterion, v: number | undefined): number | null =>
  isScore(v) ? toLevel(goodScore(c, v)) - 1 : null

const isScore = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 10

const r1 = (x: number) => Math.round(x * 10) / 10

/** Điểm ngày (1–10, một số lẻ) từ các tiêu chí đã chấm; chưa chấm gì → null */
export function dayScore(e?: Partial<JournalEntry>): number | null {
  if (!e) return null
  const xs = CRITERIA.filter((c) => isScore(e[c.key])).map((c) => goodScore(c, e[c.key] as number))
  return xs.length ? r1(xs.reduce((a, b) => a + b, 0) / xs.length) : null
}

/** Số tiêu chí đã chấm */
export const ratedCount = (e?: Partial<JournalEntry>) =>
  e ? CRITERIA.filter((c) => isScore(e[c.key])).length : 0

/** Điểm 1–10 → mức 1–5 (làm tròn điểm trước: 7,3 → 7 → Tốt; 8,5 → 9 → Rất tốt) */
export function toLevel(score: number): Level {
  const n = Math.min(10, Math.max(1, Math.round(score)))
  return Math.ceil(n / 2) as Level
}

export const levelLabel = (score: number) => LEVELS[toLevel(score) - 1]

/**
 * Tâm trạng 1–5 hiển thị ở Nhật ký: số anh chọn tay luôn thắng; chưa chọn → mức quy đổi từ điểm ngày.
 * `auto` = true khi là số tự tính (để ghi rõ nguồn).
 */
export function journalMood(e?: JournalEntry): { v: number; auto: boolean } | null {
  if (e?.mood) return { v: e.mood, auto: false }
  const s = dayScore(e)
  return s === null ? null : { v: toLevel(s), auto: true }
}

/** Gộp điểm vừa chấm vào tài liệu Nhật ký của ngày (giữ các ô khác); `undefined` = bỏ chấm tiêu chí đó */
export function withRating(
  e: Partial<JournalEntry> | undefined,
  date: IsoDate,
  patch: Partial<Record<CriterionKey, number | undefined>>,
): Partial<JournalEntry> & { date: IsoDate } {
  const next: Partial<JournalEntry> & { date: IsoDate } = { ...(e ?? {}), date }
  for (const c of CRITERIA)
    if (c.key in patch) {
      const v = patch[c.key]
      if (isScore(v)) next[c.key] = v
      else delete next[c.key]
    }
  return next
}

// ---------- báo cáo xu hướng ----------

export type RangeDays = 7 | 30 | 90

export interface DayPoint {
  date: IsoDate
  score: number | null
  /** Trung bình trượt 7 ngày (cần ≥ 3 ngày có chấm trong cửa sổ) */
  ma7: number | null
}

const mean = (xs: number[]) => (xs.length ? r1(xs.reduce((a, b) => a + b, 0) / xs.length) : null)

/** Các ngày `[today − n + 1 … today]` */
export const rangeDays = (today: IsoDate, n: number): IsoDate[] =>
  Array.from({ length: n }, (_, i) => addDays(today, i - n + 1))

/** Chuỗi điểm theo ngày + trung bình trượt 7 ngày (cửa sổ tính cả 6 ngày trước kỳ để đầu kỳ không bị cụt) */
export function trend(journal: Map<IsoDate, JournalEntry>, today: IsoDate, n: number): DayPoint[] {
  const all = rangeDays(today, n + 6).map((d) => dayScore(journal.get(d)))
  return rangeDays(today, n).map((date, i) => {
    const win = all.slice(i, i + 7).filter((v): v is number => v !== null)
    return { date, score: all[i + 6], ma7: win.length >= 3 ? mean(win) : null }
  })
}

export interface Summary {
  /** Trung bình điểm ngày trong kỳ */
  avg: number | null
  /** Trung bình kỳ liền trước cùng độ dài */
  prevAvg: number | null
  /** avg − prevAvg (cả hai có mới tính) */
  delta: number | null
  rated: number
  days: number
  best: { date: IsoDate; score: number } | null
  worst: { date: IsoDate; score: number } | null
  /** Số ngày theo mức 1..5 (chỉ số 0 = Rất tệ) */
  levels: [number, number, number, number, number]
  /** Từng tiêu chí: trung bình (thang gốc 1–10, căng thẳng giữ nguyên chiều) + chênh với kỳ trước */
  criteria: { key: CriterionKey; avg: number | null; delta: number | null; values: (number | null)[] }[]
}

/** Tổng hợp kỳ `n` ngày kết thúc hôm nay, so với `n` ngày liền trước */
export function summarize(journal: Map<IsoDate, JournalEntry>, today: IsoDate, n: number): Summary {
  const cur = rangeDays(today, n)
  const prev = rangeDays(addDays(today, -n), n)
  const scores = (ds: IsoDate[]) =>
    ds
      .map((d) => ({ date: d, s: dayScore(journal.get(d)) }))
      .filter((x): x is { date: IsoDate; s: number } => x.s !== null)
  const c = scores(cur)
  const p = scores(prev)
  const avg = mean(c.map((x) => x.s))
  const prevAvg = mean(p.map((x) => x.s))
  const levels: Summary['levels'] = [0, 0, 0, 0, 0]
  for (const x of c) levels[toLevel(x.s) - 1]++
  let best: Summary['best'] = null
  let worst: Summary['worst'] = null
  for (const x of c) {
    // ngày gần nhất thắng khi bằng điểm (duyệt từ cũ → mới, dùng ≥ / ≤)
    if (!best || x.s >= best.score) best = { date: x.date, score: x.s }
    if (!worst || x.s <= worst.score) worst = { date: x.date, score: x.s }
  }
  const pick = (ds: IsoDate[], k: CriterionKey) =>
    ds.map((d) => {
      const v = journal.get(d)?.[k]
      return isScore(v) ? v : null
    })
  const criteria = CRITERIA.map((cr) => {
    const values = pick(cur, cr.key)
    const a = mean(values.filter((v): v is number => v !== null))
    const b = mean(pick(prev, cr.key).filter((v): v is number => v !== null))
    return { key: cr.key, avg: a, delta: a !== null && b !== null ? r1(a - b) : null, values }
  })
  return {
    avg,
    prevAvg,
    delta: avg !== null && prevAvg !== null ? r1(avg - prevAvg) : null,
    rated: c.length,
    days: n,
    best,
    worst,
    levels,
    criteria,
  }
}

/** "+0,6" / "−1,2" / "0" — số kiểu Việt (dấu phẩy) */
export function signed(x: number): string {
  const s = Math.abs(x).toFixed(1).replace('.', ',').replace(/,0$/, '')
  return x > 0 ? `+${s}` : x < 0 ? `−${s}` : '0'
}

/** 7.3 → "7,3" */
export const vn1 = (x: number) => x.toFixed(1).replace('.', ',').replace(/,0$/, '')
