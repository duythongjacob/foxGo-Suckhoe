/**
 * Giữ cài đặt giao diện + sáng/tối (chép Muse PRD-009) và áp vào <html>: `data-theme`, `data-bg` (nền), `data-motion` (giảm
 * chuyển động), biến `--ui-scale` (cỡ chữ → CSS zoom), `--app-accent` (màu nhấn). Script đầu index.html đã đặt các giá trị này trước khi vẽ;
 * ở đây áp lại mỗi khi người dùng đổi. Tài liệu: docs/features/cai-dat.md.
 */
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ACCENTS, accentColor, DEFAULT_SETTINGS, SCALES, type AppSettings } from '@/lib/settings'
import { parseTheme, resolveTheme, THEME_KEY, type ThemeMode } from '@/lib/theme'
import { useMedia } from './hooks'
import { readSettings, saveSettings, SettingsContext, type SettingsCtx } from './settingsStore'

function readThemeMode(): ThemeMode {
  try {
    return parseTheme(localStorage.getItem(THEME_KEY))
  } catch {
    return 'system'
  }
}

function saveThemeMode(m: ThemeMode): void {
  try {
    // "Theo máy" = không lưu gì (script index.html coi thiếu khóa là theo máy)
    if (m === 'system') localStorage.removeItem(THEME_KEY)
    else localStorage.setItem(THEME_KEY, m)
  } catch {
    // bỏ qua
  }
}

export default function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(readSettings)
  const [themeMode, setMode] = useState(readThemeMode)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const sysDark = useMedia('(prefers-color-scheme: dark)')
  const sysReduce = useMedia('(prefers-reduced-motion: reduce)')
  const theme = resolveTheme(themeMode, sysDark)
  const reducedMotion = settings.reduceMotion || sysReduce

  useEffect(() => {
    const el = document.documentElement
    el.dataset.theme = theme
    el.dataset.bg = settings.background
    if (settings.reduceMotion) el.dataset.motion = 'reduce'
    else delete el.dataset.motion
    el.style.setProperty('--ui-scale', String(SCALES[settings.scale].zoom))
    // màu nhấn: ghi đè token --app-accent (global.css) theo chế độ đang vẽ
    const a = accentColor(settings.accent, theme === 'dark')
    el.style.setProperty('--app-accent', a)
    el.style.setProperty('--app-accent-soft', `color-mix(in srgb, ${a} 12%, transparent)`)
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', ACCENTS[settings.accent].light)
  }, [theme, settings])

  const update = useCallback((patch: Partial<AppSettings>) => {
    setSettings((s) => {
      const next = { ...s, ...patch }
      saveSettings(next)
      return next
    })
  }, [])

  const setThemeMode = useCallback((m: ThemeMode) => {
    setMode(m)
    saveThemeMode(m)
  }, [])

  const reset = useCallback(() => {
    setSettings(DEFAULT_SETTINGS)
    saveSettings(DEFAULT_SETTINGS)
    setThemeMode('system')
  }, [setThemeMode])

  const value = useMemo<SettingsCtx>(
    () => ({
      settings,
      update,
      reset,
      themeMode,
      setThemeMode,
      theme,
      reducedMotion,
      drawerOpen,
      setDrawerOpen,
    }),
    [settings, update, reset, themeMode, setThemeMode, theme, reducedMotion, drawerOpen],
  )
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}
