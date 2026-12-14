/**
 * Gốc app (khung chép từ FoxGo Muse): SettingsProvider (cài đặt + sáng/tối) → ConfigProvider AntD (phong cách
 * Cognitive Minimalism như FoxGo Mind, tiếng Việt) → MotionRoot → UserProvider (đăng nhập + phiên tập + nhật ký) →
 * thanh trên + trang theo hash (vào trang có hiệu ứng) + thanh dưới (điện thoại) + ngăn Cài đặt + FocusTimer chạy ngầm + màn Bình tĩnh / Nghỉ mắt.
 * Trang ngoài Hôm nay nạp lười. Luồng: docs/LUONG_CODE.md.
 */
import {
  BookOutlined,
  CoffeeOutlined,
  HeartOutlined,
  HomeOutlined,
  LineChartOutlined,
  RocketOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons'
import { App as AntApp, ConfigProvider, theme as antTheme } from 'antd'
import viVN from 'antd/locale/vi_VN'
import { m } from 'motion/react'
import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import MotionRoot from '@/components/MotionRoot'
import { pageIn } from '@/components/motionPresets'
import HomePage from '@/features/home/HomePage'
import { href, NAV, type RouteName } from '@/lib/route'
import { accentColor } from '@/lib/settings'
import FocusTimer from './FocusTimer'
import WaterTimer from './WaterTimer'
import { useIsMobile, useRoute } from './hooks'
import SettingsDrawer from './SettingsDrawer'
import SettingsProvider from './SettingsProvider'
import { useSettings } from './settingsStore'
import TopBar from './TopBar'
import { openCalm, useCalmOpen } from './calmStore'
import { useEyesOpen } from './eyesStore'
import { useSearchHotkeys, useSearchOpen } from './searchStore'
import UserProvider from './UserProvider'

const KegelPage = lazy(() => import('@/features/kegel/KegelPage'))
const BreathPage = lazy(() => import('@/features/breath/BreathPage'))
const MovePage = lazy(() => import('@/features/move/MovePage'))
const FocusPage = lazy(() => import('@/features/focus/FocusPage'))
const JournalPage = lazy(() => import('@/features/journal/JournalPage'))
const HistoryPage = lazy(() => import('@/features/history/HistoryPage'))
const ReportPage = lazy(() => import('@/features/report/ReportPage'))
const CalmOverlay = lazy(() => import('@/features/calm/CalmOverlay'))
const EyeBreakOverlay = lazy(() => import('@/features/eyes/EyeBreakOverlay'))
const SearchPalette = lazy(() => import('./SearchPalette'))

/** Tìm kiếm Ctrl+K / `/` (PRD-007): nạp lười lần đầu mở, sau đó giữ để có hiệu ứng đóng */
function SearchHost() {
  useSearchHotkeys()
  const open = useSearchOpen()
  const [ever, setEver] = useState(false)
  useEffect(() => {
    if (open) setEver(true)
  }, [open])
  return open || ever ? (
    <Suspense fallback={null}>
      <SearchPalette />
    </Suspense>
  ) : null
}

/** Màn nghỉ mắt 20-20-20 (PRD-004) — mở bằng app/eyesStore.ts openEyes() */
function EyesHost() {
  const kind = useEyesOpen()
  return kind ? (
    <Suspense fallback={null}>
      <EyeBreakOverlay kind={kind} />
    </Suspense>
  ) : null
}

/** Màn Bình tĩnh + phím tắt `B` (PRD-002) — bỏ qua khi đang gõ chữ hoặc giữ phím bổ trợ */
function CalmHost() {
  const open = useCalmOpen()
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key !== 'b' && e.key !== 'B') return
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const t = e.target
      if (t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))
        return
      openCalm()
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [])
  return open ? (
    <Suspense fallback={null}>
      <CalmOverlay />
    </Suspense>
  ) : null
}

/** Màu AntD cần mã thật (không đọc biến CSS) — khớp src/styles/global.css. ink = nút chính / link. */
const COLORS = {
  light: {
    ink: '#172033',
    onInk: '#ffffff',
    border: '#e8ecf2',
    borderStrong: '#cfd6e2',
    ring: 'rgba(23, 32, 51, 0.07)',
    bg: '#ffffff',
  },
  dark: {
    ink: '#e6eaf2',
    onInk: '#0d111a',
    border: '#232c3d',
    borderStrong: '#36425a',
    ring: 'rgba(230, 234, 242, 0.09)',
    bg: '#131926',
  },
}

export default function Root() {
  return (
    <SettingsProvider>
      <Themed />
    </SettingsProvider>
  )
}

function Themed() {
  const { theme, reducedMotion, settings } = useSettings()
  const dark = theme === 'dark'
  const c = { ...COLORS[theme], accent: accentColor(settings.accent, dark) }
  return (
    <ConfigProvider
      locale={viVN}
      theme={{
        algorithm: dark ? antTheme.darkAlgorithm : antTheme.defaultAlgorithm,
        token: {
          colorPrimary: c.ink,
          colorLink: c.ink,
          colorTextLightSolid: c.onInk,
          colorBorder: c.border,
          colorBgContainer: c.bg,
          borderRadius: 10,
          borderRadiusLG: 14,
          fontFamily: "'Inter', 'Be Vietnam Pro', system-ui, -apple-system, 'Segoe UI', sans-serif",
        },
        components: {
          Button: { primaryShadow: 'none', defaultShadow: 'none' },
          Progress: { defaultColor: c.accent, remainingColor: c.border },
          Slider: {
            trackBg: c.accent,
            trackHoverBg: c.accent,
            handleColor: c.accent,
            handleActiveColor: c.accent,
            railBg: c.border,
            railHoverBg: c.border,
          },
          Segmented: { itemSelectedBg: c.bg },
          Input: {
            activeBorderColor: c.borderStrong,
            hoverBorderColor: c.borderStrong,
            activeShadow: `0 0 0 4px ${c.ring}`,
          },
        },
      }}
    >
      <AntApp>
        <MotionRoot reduce={reducedMotion}>
          <UserProvider>
            <Shell />
          </UserProvider>
        </MotionRoot>
      </AntApp>
    </ConfigProvider>
  )
}

const NAV_ICON: Record<string, ReactNode> = {
  home: <HomeOutlined />,
  kegel: <HeartOutlined />,
  breath: <CoffeeOutlined />,
  move: <RocketOutlined />,
  focus: <ThunderboltOutlined />,
  journal: <BookOutlined />,
  report: <LineChartOutlined />,
}

/** Thanh dưới trên điện thoại: 5 trang chính (Nhật ký vào từ menu tài khoản), ngón cái với tới. ≤ 400px chỉ còn icon (aria-label giữ tên). */
function BottomNav({ current }: { current: RouteName }) {
  return (
    <nav className="fh-bottom" aria-label="Trang">
      {NAV.filter((n) => n.mobile !== false).map((n) => (
        <a
          key={n.name}
          href={href(n.name)}
          aria-label={n.label}
          title={n.label}
          aria-current={current === n.name ? 'page' : undefined}
        >
          {NAV_ICON[n.name]}
          <span>{n.label}</span>
        </a>
      ))}
    </nav>
  )
}

function Page({ name }: { name: RouteName }) {
  switch (name) {
    case 'kegel':
      return <KegelPage />
    case 'breath':
      return <BreathPage />
    case 'move':
      return <MovePage />
    case 'focus':
      return <FocusPage />
    case 'journal':
      return <JournalPage />
    case 'report':
      return <ReportPage />
    case 'history':
      return <HistoryPage />
    default:
      return <HomePage />
  }
}

function Shell() {
  const route = useRoute()
  // 6 trang không vừa thanh trên dưới ~860px (chữ chồng lên nút) → từ đó dùng thanh dưới như điện thoại
  const mobile = useIsMobile(860)
  return (
    <div className={`fh-shell${mobile ? ' has-bottom' : ''}`}>
      <TopBar mobile={mobile} current={route.name} />
      <main className="fh-main">
        <Suspense fallback={<div className="fh-page" aria-busy="true" />}>
          <m.div key={route.name} {...pageIn}>
            <Page name={route.name} />
          </m.div>
        </Suspense>
      </main>
      {mobile && <BottomNav current={route.name} />}
      <SettingsDrawer mobile={mobile} />
      <FocusTimer />
      <WaterTimer />
      <CalmHost />
      <EyesHost />
      <SearchHost />
    </div>
  )
}
