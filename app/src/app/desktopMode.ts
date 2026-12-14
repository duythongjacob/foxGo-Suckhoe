/**
 * "Chế độ máy tính" trên điện thoại (chép FoxGo Muse PRD-009 ← FoxGo Mind FW-029 `app/desktopMode.ts`, bỏ phần khung ép iframe):
 * lưu lựa chọn, đặt thẻ viewport, hook cho mục "Giao diện" trong ngăn Cài đặt. Hàm thuần + hằng số:
 * src/lib/desktopMode.ts. Tài liệu: docs/features/cai-dat.md.
 */
import { useState } from 'react'
import {
  DESKTOP_APPLIED_Q,
  DESKTOP_MODE_KEY,
  desktopLayoutApplied,
  isNarrowDevice,
  viewportContent,
} from '@/lib/desktopMode'
import { useMedia } from './hooks'

/** Đọc lựa chọn (chỉ trên trình duyệt này); lỗi bộ nhớ → coi như tắt */
export function readDesktopMode(): boolean {
  try {
    return localStorage.getItem(DESKTOP_MODE_KEY) === '1'
  } catch {
    return false
  }
}

/** Gắn thẻ viewport theo lựa chọn (index.html đã làm lúc tải; đây là khi bật/tắt) */
function applyDesktopMode(on: boolean): void {
  document.querySelector('meta[name="viewport"]')?.setAttribute('content', viewportContent(on))
  document.documentElement.classList.toggle('desktop-mode', on)
}

/**
 * Lưu rồi áp dụng. Trình duyệt nào không nhận viewport đổi sau khi tải (Safari iOS, webview) → bố cục không đổi →
 * tải lại trang để index.html đặt viewport ngay từ đầu.
 */
function setDesktopMode(on: boolean): void {
  try {
    if (on) localStorage.setItem(DESKTOP_MODE_KEY, '1')
    else localStorage.removeItem(DESKTOP_MODE_KEY)
  } catch {
    // bỏ qua
  }
  applyDesktopMode(on)
  window.scrollTo(0, 0) // về đầu trang cho trình duyệt tính lại tỷ lệ thu phóng
  // chờ trình duyệt bố cục lại (2 khung hình) rồi kiểm tra; chưa đổi → tải lại
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      if (!desktopLayoutApplied(on, document.documentElement.clientWidth)) window.location.reload()
    }),
  )
}

/**
 * Trạng thái + nút bật/tắt. Mục chỉ hiện (`available`) khi màn thật là điện thoại / máy tính bảng dọc, hoặc khi đang
 * bật (để còn đường quay lại). `applied` = đang bật VÀ bố cục đã rộng ≥ 1280px.
 */
export function useDesktopMode() {
  const [on, setOn] = useState(readDesktopMode)
  const wide = useMedia(DESKTOP_APPLIED_Q)
  return {
    on,
    applied: on && wide,
    available: on || isNarrowDevice(window.screen?.width ?? 0),
    toggle: () => {
      setDesktopMode(!on)
      setOn(!on)
    },
  }
}
