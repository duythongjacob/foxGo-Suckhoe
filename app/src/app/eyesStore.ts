/**
 * Nghỉ mắt (PRD-004) — kho nhỏ dùng chung ngoài React (useSyncExternalStore):
 *  - Bài đang mở (`quick` / `long` / null) — mở từ thẻ ở Tập trung, thẻ ở Hôm nay, lời nhắc giữa phiên; màn phủ
 *    features/eyes/EyeBreakOverlay.tsx gắn ở Root.
 *  - Số lần nghỉ mắt theo ngày: localStorage `fh.eyes.log` — chỉ trên máy, nhiều tab cùng thấy (sự kiện storage).
 *  - Mốc nhắc đã xử lý `fh.eyes.nudge` — nhiều tab cùng mở không nhắc trùng một mốc.
 * Hàm thuần: lib/eyes.ts. Tài liệu: docs/features/nghi-mat.md.
 */
import { useSyncExternalStore } from 'react'
import { addEyeBreak, cleanEyesLog, type EyeKind, type EyesLog } from '@/lib/eyes'
import type { IsoDate } from '@/lib/types'

const LOG_KEY = 'fh.eyes.log'
const NUDGE_KEY = 'fh.eyes.nudge'

const read = (k: string): unknown => {
  try {
    return JSON.parse(localStorage.getItem(k) ?? 'null')
  } catch {
    return null
  }
}
const put = (k: string, v: unknown) => {
  try {
    localStorage.setItem(k, JSON.stringify(v))
  } catch {
    /* trình duyệt chặn lưu trữ → chỉ giữ trong phiên */
  }
}

let open: EyeKind | null = null
let log: EyesLog = cleanEyesLog(read(LOG_KEY))
const subs = new Set<() => void>()
const emit = () => subs.forEach((f) => f())
const subscribe = (f: () => void) => {
  subs.add(f)
  return () => subs.delete(f)
}

if (typeof window !== 'undefined')
  window.addEventListener('storage', (e) => {
    if (e.key !== LOG_KEY) return
    log = cleanEyesLog(read(LOG_KEY))
    emit()
  })

/** Mở màn nghỉ mắt (bắt đầu ngay). Đang mở một bài thì giữ nguyên. */
export function openEyes(kind: EyeKind = 'quick'): void {
  if (open) return
  open = kind
  emit()
}

export function closeEyes(): void {
  if (!open) return
  open = null
  emit()
}

/** Cộng một lần nghỉ mắt vào ngày `date` */
export function logEyeBreak(date: IsoDate): void {
  log = addEyeBreak(cleanEyesLog(read(LOG_KEY)), date)
  put(LOG_KEY, log)
  emit()
}

/** Mốc nhắc cao nhất đã xử lý của phiên tập trung bắt đầu lúc `startedAt` (0 = chưa) — đọc từ máy, chung các tab */
export function nudgeMark(startedAt: number): number {
  const v = read(NUDGE_KEY) as { s?: unknown; m?: unknown } | null
  return v && v.s === startedAt && typeof v.m === 'number' ? v.m : 0
}

export function setNudgeMark(startedAt: number, mark: number): void {
  put(NUDGE_KEY, { s: startedAt, m: mark })
}

export const useEyesOpen = () => useSyncExternalStore(subscribe, () => open)
export const useEyesLog = (): EyesLog => useSyncExternalStore(subscribe, () => log)
