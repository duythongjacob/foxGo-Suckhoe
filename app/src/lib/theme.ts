/**
 * Sáng / tối / theo hệ thống. Khóa `fh.theme` — khớp script đầu `index.html` (đặt chế độ trước khi vẽ).
 * Tài liệu: docs/features/khung-app.md.
 */
export type ThemeMode = 'light' | 'dark' | 'system'

export const THEME_KEY = 'fh.theme'

/** Chế độ thật sẽ vẽ */
export function resolveTheme(mode: ThemeMode, systemDark: boolean): 'light' | 'dark' {
  return mode === 'system' ? (systemDark ? 'dark' : 'light') : mode
}

/** Bấm nút đổi: đang tối → sáng, đang sáng → tối (bỏ "hệ thống" sau lần bấm đầu — giống Manager) */
export function nextTheme(current: 'light' | 'dark'): ThemeMode {
  return current === 'dark' ? 'light' : 'dark'
}

/** Giá trị lưu hợp lệ, sai → system */
export function parseTheme(v: string | null): ThemeMode {
  return v === 'light' || v === 'dark' ? v : 'system'
}
