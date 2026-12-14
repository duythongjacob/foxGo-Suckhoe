/**
 * Mở / đóng hộp tìm kiếm (PRD-007) — một cờ dùng chung giữa nút kính lúp trên thanh trên, phím tắt Ctrl+K / `/` và
 * hộp tìm (app/SearchPalette.tsx, gắn ở Root). Như app/calmStore.ts. Tài liệu: docs/features/tim-kiem.md.
 */
import { useEffect, useSyncExternalStore } from 'react'

let open = false
const subs = new Set<() => void>()
const emit = () => subs.forEach((f) => f())

export function openSearch(): void {
  if (open) return
  open = true
  emit()
}

export function closeSearch(): void {
  if (!open) return
  open = false
  emit()
}

export function useSearchOpen(): boolean {
  return useSyncExternalStore(
    (f) => {
      subs.add(f)
      return () => subs.delete(f)
    },
    () => open,
  )
}

/** Phím tắt mở tìm kiếm — gắn một lần ở Root */
export function useSearchHotkeys(): void {
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target
      const typing =
        t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        openSearch()
      } else if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault()
        openSearch()
      }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [])
}
