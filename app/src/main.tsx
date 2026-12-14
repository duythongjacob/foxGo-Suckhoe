/**
 * Điểm vào: font (từ node_modules, không tải Google Fonts) + CSS token, vẽ <Root/>, đăng ký service worker (PWA — chỉ
 * bản build). Luồng tổng thể: docs/LUONG_CODE.md.
 */
import React from 'react'
import ReactDOM from 'react-dom/client'
import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/500.css'
import '@fontsource/be-vietnam-pro/600.css'
import '@fontsource/be-vietnam-pro/700.css'
// Cognitive Minimalism (như FoxGo Mind): thân chữ Inter (có bộ dấu tiếng Việt), tiêu đề Be Vietnam Pro
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import { hidePreload } from './app/preload'
import Root from './app/Root'
import './styles/global.css'
import './styles/app.css'

// Chỉ bản build: khi dev, service worker giữ file cũ gây khó sửa code
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => void navigator.serviceWorker.register('/sw.js').catch(() => {}))
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>,
)
hidePreload()
