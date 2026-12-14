/**
 * Đọc / dựng hash route (PRD-000 mục 3): `#/` Hôm nay · `#/kegel` · `#/tho` Thở & Thiền · `#/tap-trung` · `#/nhat-ky`
 * · `#/van-dong` (PRD-001) · `#/danh-gia` báo cáo đánh giá ngày (PRD-005) · `#/lich-su`. Hash route vì Firebase Hosting tĩnh + PWA mở offline không cần cấu hình máy chủ.
 * Tài liệu: docs/features/khung-app.md.
 */
export type RouteName = 'home' | 'kegel' | 'breath' | 'move' | 'focus' | 'journal' | 'report' | 'history'

export interface Route {
  name: RouteName
}

/** Đường dẫn hash của từng trang (thứ tự = thứ tự thanh điều hướng) */
export const PATHS: Record<RouteName, string> = {
  home: '',
  kegel: 'kegel',
  breath: 'tho',
  move: 'van-dong',
  focus: 'tap-trung',
  journal: 'nhat-ky',
  report: 'danh-gia',
  history: 'lich-su',
}

/** `location.hash` → trang; lạ → Hôm nay */
export function parseRoute(hash: string): Route {
  const first = hash.replace(/^#\/?/, '').split(/[/?]/)[0]
  const hit = (Object.keys(PATHS) as RouteName[]).find((k) => PATHS[k] && PATHS[k] === first)
  return { name: hit ?? 'home' }
}

/** Trang → hash */
export const routeHash = (r: Route) => `#/${PATHS[r.name]}`

/** Link tới trang theo tên (dùng trong href) */
export const href = (name: RouteName) => routeHash({ name })

/**
 * Các trang chính, theo thứ tự thanh trên (máy tính). Lịch sử nằm trong menu tài khoản. Điện thoại: thanh dưới bỏ
 * Nhật ký (`mobile: false`, vào từ menu tài khoản) để còn 5 ô vừa 375px — PRD-001 câu hỏi 4.
 */
export const NAV: { name: RouteName; label: string; mobile?: false }[] = [
  { name: 'home', label: 'Hôm nay' },
  { name: 'kegel', label: 'Kegel' },
  { name: 'breath', label: 'Meditation' },
  { name: 'move', label: 'Vận động' },
  { name: 'focus', label: 'Tập trung' },
  { name: 'journal', label: 'Nhật ký', mobile: false },
  { name: 'report', label: 'Đánh giá', mobile: false },
]
