/**
 * Cài đặt giao diện (chép Muse PRD-009): đọc/ghi localStorage, context cho component. Kiểu & bảng giá trị (hàm thuần) ở
 * src/lib/settings.ts; nhà cung cấp (state + áp vào <html>) ở SettingsProvider.tsx. Tài liệu:
 * docs/features/cai-dat.md.
 */
import { createContext, useContext } from 'react'
import { DEFAULT_SETTINGS, normalizeSettings, SETTINGS_KEY, type AppSettings } from '@/lib/settings'
import type { ThemeMode } from '@/lib/theme'

export function readSettings(): AppSettings {
  try {
    return normalizeSettings(JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? 'null'))
  } catch {
    return DEFAULT_SETTINGS
  }
}

export function saveSettings(s: AppSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s))
  } catch {
    // trình duyệt chặn lưu trữ → chỉ áp dụng trong phiên
  }
}

export interface SettingsCtx {
  settings: AppSettings
  update: (patch: Partial<AppSettings>) => void
  /** Về mặc định (cả sáng/tối về "Theo máy") */
  reset: () => void
  /** Lựa chọn sáng/tối/theo máy */
  themeMode: ThemeMode
  setThemeMode: (m: ThemeMode) => void
  /** Chế độ đang vẽ thật */
  theme: 'light' | 'dark'
  /** Đang giảm chuyển động (cài đặt bật HOẶC máy bật) */
  reducedMotion: boolean
  drawerOpen: boolean
  setDrawerOpen: (open: boolean) => void
}

export const SettingsContext = createContext<SettingsCtx | null>(null)

export function useSettings(): SettingsCtx {
  const c = useContext(SettingsContext)
  if (!c) throw new Error('useSettings phải dùng bên trong SettingsProvider')
  return c
}
