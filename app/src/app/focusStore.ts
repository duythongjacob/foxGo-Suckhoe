/**
 * Trạng thái đồng hồ Tập trung dùng chung toàn app (chép từ FoxGo Mind FM-030 — PRD-000 mục 3.4). Kho nhỏ ngoài
 * React (useSyncExternalStore):
 *  - Lưu localStorage `fh.focus.state` / `fh.focus.settings` / `fh.focus.log` → chuyển trang, tải lại trang vẫn chạy
 *    tiếp. đồng hồ chỉ trên máy này; phiên đủ giờ còn được ghi thành phiên tập `focus` (UserProvider) để Hôm nay / chuỗi ngày đồng bộ giữa các máy.
 *  - Nhiều tab: nghe sự kiện `storage` → các tab cùng thấy một đồng hồ.
 * Quy tắc thời gian (hàm thuần): lib/focus.ts. Hết giờ: app/FocusTimer.tsx. Tài liệu: docs/features/tap-trung.md.
 */
import { useEffect, useState, useSyncExternalStore } from 'react'
import {
  addMinutes,
  choosePhase,
  cleanLog,
  cleanSettings,
  idleState,
  isRunning,
  start,
  type FocusLog,
  type FocusSettings,
  type FocusState,
} from '@/lib/focus'

const STATE_KEY = 'fh.focus.state'
const SETTINGS_KEY = 'fh.focus.settings'
const LOG_KEY = 'fh.focus.log'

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

function readState(s: FocusSettings): FocusState {
  const v = read(STATE_KEY) as Partial<FocusState> | null
  if (!v || typeof v !== 'object' || !['focus', 'short', 'long'].includes(v.phase as string))
    return idleState(s)
  return { ...idleState(s), ...v, topic: typeof v.topic === 'string' ? v.topic : '' }
}

let settings = cleanSettings(read(SETTINGS_KEY))
let state = readState(settings)
let log = cleanLog(read(LOG_KEY))
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

if (typeof window !== 'undefined')
  window.addEventListener('storage', (e) => {
    if (e.key === STATE_KEY) state = readState(settings)
    else if (e.key === SETTINGS_KEY) settings = cleanSettings(read(SETTINGS_KEY))
    else if (e.key === LOG_KEY) log = cleanLog(read(LOG_KEY))
    else return
    emit()
  })

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

/** Ghi trạng thái mới (lưu máy + báo mọi nơi đang hiển thị). */
export function setFocus(next: FocusState): void {
  state = next
  put(STATE_KEY, next)
  emit()
}

/** Đọc lại trạng thái mới nhất từ máy (tab khác có thể vừa ghi) — dùng trước khi ghi phút để không ghi trùng. */
export function freshFocus(): FocusState {
  state = readState(settings)
  return state
}

/** Bắt đầu phiên tập trung ngay (Ctrl+K). Đang chạy một phiên tập trung thì giữ nguyên. */
export function startFocus(): void {
  const cur = freshFocus()
  if (cur.phase === 'focus' && isRunning(cur)) return
  setFocus(start(choosePhase(cur, 'focus', settings), Date.now()))
}

export function setFocusSettings(next: FocusSettings): void {
  settings = cleanSettings(next)
  put(SETTINGS_KEY, settings)
  emit()
}

/** Cộng phút tập trung vào ngày `date` (gọi khi một phiên tập trung kết thúc đủ giờ). */
export function logMinutes(date: string, min: number): void {
  log = addMinutes(cleanLog(read(LOG_KEY)), date, min)
  put(LOG_KEY, log)
  emit()
}

export const useFocus = () => useSyncExternalStore(subscribe, () => state)
export const useFocusSettings = () => useSyncExternalStore(subscribe, () => settings)
export const useFocusLog = (): FocusLog => useSyncExternalStore(subscribe, () => log)

/** Giờ hiện tại (ms), cập nhật mỗi `ms` khi `on` — để vẽ số đếm ngược. Tắt khi không chạy → không tốn pin. */
export function useNow(on: boolean, ms = 1000): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!on) return
    setNow(Date.now())
    const t = setInterval(() => setNow(Date.now()), ms)
    return () => clearInterval(t)
  }, [on, ms])
  return now
}
