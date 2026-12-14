/**
 * Linh vật Fox.SứcKhỏe — **một chấm có quầng sáng** màu đỏ hồng (PRD-000 câu hỏi 3, mặc định anh duyệt 14/12/2026:
 * chấm như FoxGo Mind / Muse, không dùng cáo trong app). Vẽ bằng CSS (`styles/app.css` mục "linh vật chấm") để tự
 * theo màu nhấn (`--app-accent`) và nền sáng / tối. Ảnh tĩnh `public/dot/dot-health.svg` chỉ dùng cho icon cài app.
 *  - `breathe`: quầng "thở" chậm (trang chủ, màn trống)
 *  - `mood`: 'calm' (mặc định) · 'happy' quầng rộng (đạt mục tiêu) · 'sleepy' xám không quầng
 * Tài liệu: docs/features/khung-app.md (mục Linh vật).
 */
import type { CSSProperties } from 'react'

export type DotMood = 'calm' | 'happy' | 'sleepy'

/** Chấm trang trí (ẩn với trình đọc màn hình). `size` = bề rộng cả quầng (px); lõi ≈ 36%. */
export default function HealthDot({
  mood = 'calm',
  size = 40,
  breathe = false,
  className,
}: {
  mood?: DotMood
  size?: number
  breathe?: boolean
  className?: string
}) {
  return (
    <span
      className={`fh-dot${breathe ? ' is-breathe' : ''}${className ? ` ${className}` : ''}`}
      data-mood={mood}
      style={{ '--dot-size': `${size}px` } as CSSProperties}
      aria-hidden
    >
      <i />
    </span>
  )
}
