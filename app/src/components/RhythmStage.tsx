/**
 * Sân khấu của máy nhịp — giống artifact Kegel: vòng tiến độ cả bài + quả cầu phồng (siết / hít) / xẹp (thả / thở ra)
 * + chữ pha và giây còn lại ở giữa. Dùng ở Kegel và Thở & Thiền (cả hẹn giờ thiền — truyền `full` cố định).
 * Quả cầu đổi cỡ bằng CSS transition đúng bằng thời lượng pha (tối đa 4 giây cho êm) → nhìn quả cầu là biết nhịp,
 * không cần đọc số. Giảm chuyển động: quả cầu đổi cỡ ngay, chữ vẫn đủ. Tài liệu: docs/features/may-nhip.md.
 */
import type { CSSProperties, ReactNode } from 'react'

export default function RhythmStage({
  progress,
  full,
  transitionSec,
  title,
  sub,
  dark = true,
}: {
  /** 0..1 cả bài */
  progress: number
  /** Quả cầu phồng (1) hay xẹp (0) */
  full: 0 | 1
  /** Thời lượng đổi cỡ quả cầu (giây) */
  transitionSec: number
  title: ReactNode
  sub?: ReactNode
  /** Nền tối như thẻ tập của artifact */
  dark?: boolean
}) {
  const C = 2 * Math.PI * 46
  return (
    <div className={`fh-stage${dark ? ' is-dark' : ''}`}>
      <svg className="fh-stage-ring" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="46" className="track" />
        <circle
          cx="50"
          cy="50"
          r="46"
          className="bar"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - Math.min(1, Math.max(0, progress)))}
          transform="rotate(-90 50 50)"
        />
      </svg>
      <div
        className="fh-orb"
        style={
          {
            transform: `scale(${full ? 1 : 0.6})`,
            transitionDuration: `${Math.min(4, Math.max(0.2, transitionSec))}s`,
          } as CSSProperties
        }
      />
      <div className="fh-stage-read" aria-live="polite">
        <b>{title}</b>
        {sub && <span>{sub}</span>}
      </div>
    </div>
  )
}
