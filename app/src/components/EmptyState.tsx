/**
 * Trạng thái rỗng (DESIGN_SYSTEM mục 4, kiểu FoxGo Mind): chấm đứng trơn + một câu giải thích + một nút hành động.
 */
import type { ReactNode } from 'react'
import HealthDot, { type DotMood } from './HealthDot'

export default function EmptyState({
  mood = 'calm',
  title,
  text,
  action,
}: {
  mood?: DotMood
  title: string
  text?: string
  action?: ReactNode
}) {
  return (
    <div className="fh-empty">
      <HealthDot mood={mood} size={64} />
      <div className="fh-empty-title">{title}</div>
      {text && <p className="fh-empty-text">{text}</p>}
      {action}
    </div>
  )
}
