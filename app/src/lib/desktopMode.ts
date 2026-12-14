/**
 * "Chế độ máy tính" trên điện thoại (chép Muse PRD-009) — chép cách làm của FoxGo Mind FW-029 (lib/desktopMode.ts): đổi thẻ
 * viewport sang độ rộng cố định 1280 để trình duyệt vẽ bản máy tính rồi thu nhỏ vừa màn. Bố cục điện thoại của app dựa
 * trên media query nên tự chuyển theo.
 *
 * Thẻ viewport chỉ chắc chắn được áp dụng khi có mặt LÚC TẢI TRANG (Safari iOS, webview bỏ qua thay đổi sau đó) →
 * lựa chọn lưu trong localStorage, `index.html` đọc và đặt viewport trước khi vẽ; bật/tắt mà trình duyệt không nhận thì
 * tải lại trang. Khung ép 1280px (iframe) của Mind không làm. Tài liệu: docs/features/cai-dat.md.
 */
export const DESKTOP_MODE_KEY = 'fh.desktopMode'
export const DESKTOP_WIDTH = 1280
/** Bố cục đã rộng như máy tính chưa (trình duyệt đã nhận viewport) — dùng với matchMedia */
export const DESKTOP_APPLIED_Q = `(min-width: ${DESKTOP_WIDTH}px)`
/** Phải khớp thẻ viewport mặc định trong index.html */
export const MOBILE_VIEWPORT = 'width=device-width, initial-scale=1.0, viewport-fit=cover'

/** Nội dung thẻ viewport theo lựa chọn — script đầu index.html dùng đúng chuỗi `width=1280, viewport-fit=cover` */
export const viewportContent = (desktop: boolean) =>
  desktop ? `width=${DESKTOP_WIDTH}, viewport-fit=cover` : MOBILE_VIEWPORT

/** Thiết bị thật là màn hẹp (điện thoại, máy tính bảng dọc) — đo screen.width, không đổi theo viewport */
export const isNarrowDevice = (screenWidth: number) => screenWidth > 0 && screenWidth < 900

/**
 * Bố cục hiện tại đã đúng lựa chọn chưa? (`layoutWidth` = document.documentElement.clientWidth)
 * Bật mà trang vẫn hẹp hơn 1280 → trình duyệt chưa nhận viewport mới → cần tải lại.
 */
export const desktopLayoutApplied = (desktop: boolean, layoutWidth: number) =>
  desktop ? layoutWidth >= DESKTOP_WIDTH : layoutWidth < DESKTOP_WIDTH
