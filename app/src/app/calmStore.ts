/**
 * Trạng thái mở / đóng màn "Bình tĩnh" (PRD-002 mục 3.1) — kho nhỏ dùng chung giữa nút trên thanh trên, thẻ ở Hôm
 * nay, phím tắt `B` và màn phủ (features/calm/CalmOverlay.tsx, gắn ở Root). Không cần Context: chỉ một cờ boolean.
 * Tài liệu: docs/features/giam-stress.md.
 */
import { useSyncExternalStore } from 'react'

let open = false
const subs = new Set<() => void>()
const emit = () => subs.forEach((f) => f())

/** Mở màn Bình tĩnh (bắt đầu thở ngay) */
export function openCalm(): void {
  if (open) return
  open = true
  emit()
}

export function closeCalm(): void {
  if (!open) return
  open = false
  emit()
}

/** Màn Bình tĩnh đang mở? */
export function useCalmOpen(): boolean {
  return useSyncExternalStore(
    (f) => {
      subs.add(f)
      return () => subs.delete(f)
    },
    () => open,
  )
}
