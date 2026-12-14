/**
 * Hình mắt nét mảnh cho bài nghỉ mắt (PRD-004): mở (nhìn xa — đồng tử nhỏ, thả lỏng), chớp (mi khép – mở theo nhịp),
 * nhắm (đường cong mi), nhìn lên / xuống / trái / phải (tròng mắt lệch theo hướng). Tự vẽ, màu đọc `currentColor`.
 * Giảm chuyển động (`data-motion="reduce"` hoặc hệ thống): không chớp động, tròng mắt đổi chỗ ngay — chữ vẫn đủ.
 * Dùng ở features/eyes/EyeBreakOverlay.tsx, thẻ nghỉ mắt. Tài liệu: docs/features/nghi-mat.md.
 */
import type { EyeLook } from '@/lib/eyes'

/** Độ lệch tròng mắt theo hướng nhìn (viewBox 0 0 120 72) */
const SHIFT: Record<EyeLook, [number, number]> = {
  far: [0, 0],
  blink: [0, 0],
  closed: [0, 0],
  up: [0, -9],
  down: [0, 9],
  left: [-18, 0],
  right: [18, 0],
}

export default function EyeIcon({
  look = 'far',
  size = 120,
  blinkSec = 1,
}: {
  look?: EyeLook
  size?: number
  /** Chu kỳ một lần chớp (giây) — chỉ khi `look="blink"` */
  blinkSec?: number
}) {
  const [dx, dy] = SHIFT[look]
  return (
    <svg
      className={`fh-eye is-${look}`}
      viewBox="0 0 120 72"
      width={size}
      height={(size * 72) / 120}
      aria-hidden="true"
      style={{ ['--blink' as string]: `${blinkSec}s` }}
    >
      {look === 'closed' ? (
        <>
          <path className="lid" d="M10 34 Q60 62 110 34" />
          {/* hàng mi dưới đường cong: điểm trên đường Q tại t = (x − 10) / 100 → y = 34 + 56·t·(1 − t) */}
          {[30, 45, 60, 75, 90].map((x) => {
            const t = (x - 10) / 100
            const y = 34 + 56 * t * (1 - t)
            return <path key={x} className="lash" d={`M${x} ${y.toFixed(1)} l${(x - 60) / 8} 8`} />
          })}
        </>
      ) : (
        <g className="open">
          <path className="lid" d="M8 36 Q60 -6 112 36 Q60 78 8 36 Z" />
          <g className="iris" style={{ transform: `translate(${dx}px, ${dy}px)` }}>
            <circle cx="60" cy="36" r="17" />
            <circle className="pupil" cx="60" cy="36" r={look === 'far' ? 5 : 7} />
            <circle className="glint" cx="66" cy="30" r="2.6" />
          </g>
        </g>
      )}
    </svg>
  )
}
