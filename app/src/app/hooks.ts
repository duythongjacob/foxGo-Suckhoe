/**
 * Hook nhỏ của khung app: trang hiện tại theo hash, media query, màn hẹp. Sáng/tối: SettingsProvider.tsx. Tài liệu: docs/features/khung-app.md.
 */
import { useEffect, useState } from 'react'
import { parseRoute, routeHash, type Route } from '@/lib/route'

/** Trang hiện tại; đổi khi hash đổi */
export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseRoute(location.hash))
  useEffect(() => {
    const on = () => {
      setRoute(parseRoute(location.hash))
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}

/** Chuyển trang. `replace` = không thêm vào lịch sử (gõ tìm kiếm từng chữ). */
export function navigate(r: Route, replace = false): void {
  const h = routeHash(r)
  if (replace) {
    history.replaceState(null, '', h)
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  } else location.hash = h
}

/** true khi media query `q` đang khớp; tự cập nhật khi đổi cỡ cửa sổ / cài đặt máy */
export function useMedia(q: string): boolean {
  const [m, setM] = useState(() => matchMedia(q).matches)
  useEffect(() => {
    const mql = matchMedia(q)
    const on = () => setM(mql.matches)
    on()
    mql.addEventListener('change', on)
    return () => mql.removeEventListener('change', on)
  }, [q])
  return m
}

/** Màn hẹp (điện thoại) */
export function useIsMobile(max = 640): boolean {
  return useMedia(`(max-width: ${max}px)`)
}

/** Tham số sau `?` của hash (`#/kegel?bai=mid` → hashParam('bai') = 'mid') — kết quả tìm kiếm mở thẳng bài (PRD-007) */
export function hashParam(key: string): string | null {
  const q = location.hash.split('?')[1]
  return q ? new URLSearchParams(q).get(key) : null
}

/** Như hashParam nhưng cập nhật khi hash đổi (tìm kiếm khi đang ở chính trang đó) */
export function useHashParam(key: string): string | null {
  const [v, setV] = useState(() => hashParam(key))
  useEffect(() => {
    const on = () => setV(hashParam(key))
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [key])
  return v
}
