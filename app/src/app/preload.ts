/**
 * Màn tải thương hiệu (chấm đỏ hồng "thở" + chữ "Fox.SứcKhỏe", viết sẵn trong index.html, hiện ngay cả
 * khi JS chưa tải xong — như FoxGo Mind): app vẽ xong thì mờ dần rồi gỡ khỏi DOM.
 *
 * Anh yêu cầu 23/11/2026: phải chạy HẾT hiệu ứng màn tải rồi mới vào trang → giữ màn tải tới mốc `INTRO_MS` tính từ lúc
 * trang bắt đầu tải (app tải nhanh hơn thì chờ, chậm hơn thì vào ngay). Giảm chuyển động (máy hoặc cài đặt) → màn tải
 * không chạy hiệu ứng nên không chờ. Mốc thời gian: src/lib/intro.ts. Tài liệu: docs/features/khung-app.md.
 */
import { introWait } from '@/lib/intro'

export function hidePreload(): void {
  const el = document.getElementById('fh-preload')
  if (!el) return
  const reduced =
    document.documentElement.dataset.motion === 'reduce' ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  // performance.now() = ms từ lúc trang bắt đầu tải (màn tải hiện ngay từ đó)
  setTimeout(
    // đợi một khung hình để React vẽ xong, tránh chớp trắng
    () =>
      requestAnimationFrame(() => {
        el.classList.add('done')
        setTimeout(() => el.remove(), 400)
      }),
    introWait(performance.now(), reduced),
  )
}
