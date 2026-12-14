/**
 * Uống nước (PRD-006) — kho trên máy ngoài React (useSyncExternalStore), chép FoxGo Work `app/wellStore.ts`:
 *  - `fh.water.settings`: cài đặt nhắc (chu kỳ, giờ thức, mục tiêu ly, ml / ly) — theo từng máy, vì nhắc là việc của
 *    máy đang mở app (máy tính nhắc, điện thoại không nhắc trùng).
 *  - `fh.water.remind`: mốc nhắc + tạm tắt — nhiều tab nghe sự kiện `storage` nên chỉ một tab hiện lời nhắc.
 * Số ly thật nằm ở Nhật ký (Firestore) qua app/useWater.ts. Hàm thuần: lib/water.ts. Tài liệu: docs/features/uong-nuoc.md.
 */
import { useSyncExternalStore } from 'react'
import { cleanWater, initRemind, later, type WaterRemind, type WaterSettings } from '@/lib/water'

const SETTINGS_KEY = 'fh.water.settings'
const REMIND_KEY = 'fh.water.remind'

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
    /* chỉ giữ trong phiên */
  }
}

/** Mở app lần đầu (chưa có mốc) → tính chu kỳ từ bây giờ, không nhắc ngay */
function readRemind(): WaterRemind {
  const v = read(REMIND_KEY) as Partial<WaterRemind> | null
  const n = (x: unknown, d: number) => (typeof x === 'number' && Number.isFinite(x) ? x : d)
  if (!v || typeof v !== 'object') {
    const r = initRemind(Date.now())
    put(REMIND_KEY, r)
    return r
  }
  return { last: n(v.last, Date.now()), snoozeUntil: n(v.snoozeUntil, 0) }
}

let settings = cleanWater(read(SETTINGS_KEY))
let remind = typeof window === 'undefined' ? initRemind(0) : readRemind()
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

if (typeof window !== 'undefined')
  window.addEventListener('storage', (e) => {
    if (e.key === SETTINGS_KEY) settings = cleanWater(read(SETTINGS_KEY))
    else if (e.key === REMIND_KEY) remind = readRemind()
    else return
    emit()
  })

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

function setRemind(next: WaterRemind) {
  remind = next
  put(REMIND_KEY, next)
  emit()
}

export function setWaterSettings(patch: Partial<WaterSettings>): void {
  settings = cleanWater({ ...settings, ...patch })
  put(SETTINGS_KEY, settings)
  emit()
}

/** Đọc lại mốc mới nhất (tab khác có thể vừa nhắc) — gọi trước khi quyết định nhắc */
export function freshRemind(): WaterRemind {
  remind = readRemind()
  return remind
}

/** Vừa nhắc hoặc vừa uống → chu kỳ tính lại từ bây giờ */
export const markWater = () => setRemind({ ...freshRemind(), last: Date.now() })
/** "Để sau N phút" */
export const waterLater = (min: number) => setRemind(later(freshRemind(), settings, Date.now(), min))
/** Tạm tắt nhắc N phút (0 = bật lại ngay) */
export const snoozeWater = (min: number) =>
  setRemind({ ...freshRemind(), snoozeUntil: min > 0 ? Date.now() + min * 60_000 : 0 })

export const useWaterSettings = () => useSyncExternalStore(subscribe, () => settings)
export const useWaterRemind = () => useSyncExternalStore(subscribe, () => remind)
