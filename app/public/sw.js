/*
 * Service worker Fox.SứcKhỏe (PWA): cài như app, tập được cả khi mất mạng (đồng hồ, âm báo, nhạc tự tạo đều chạy
 * trong trình duyệt).
 *  - Trang (index.html): mạng trước, lỗi mạng → bản đã lưu.
 *  - File tĩnh cùng tên miền (assets có mã băm, SVG, font): bản đã lưu trước, chưa có → mạng rồi lưu.
 * KHÔNG đụng Firebase (khác tên miền → đi thẳng mạng). Nhạc trên máy là object URL (blob:) → không qua đây.
 * Đổi chiến lược cache → tăng VERSION để xóa cache cũ.
 */
const VERSION = 'fh-v1'

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(VERSION)
      .then((c) => c.addAll(['/', '/index.html', '/manifest.webmanifest', '/icon.svg', '/favicon.svg'])),
  )
  self.skipWaiting()
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))),
  )
  self.clients.claim()
})

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request)
        .then((r) => {
          const copy = r.clone()
          caches.open(VERSION).then((c) => c.put('/index.html', copy))
          return r
        })
        .catch(() => caches.match('/index.html')),
    )
    return
  }
  e.respondWith(
    caches.match(e.request).then(
      (hit) =>
        hit ||
        fetch(e.request).then((r) => {
          if (r.ok) {
            const copy = r.clone()
            caches.open(VERSION).then((c) => c.put(e.request, copy))
          }
          return r
        }),
    ),
  )
})
