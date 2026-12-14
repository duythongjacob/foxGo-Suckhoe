/**
 * Biểu đồ cột 7 ngày gần nhất (như artifact Kegel): cột đậm = đạt mục tiêu, nhạt = có tập chưa đạt, xám = chưa tập.
 * Có nhãn thứ dưới mỗi cột và tiêu đề số liệu khi rê chuột / đọc màn hình. Dùng ở Kegel, Thở & Thiền, Hôm nay.
 */
import { dayMonth, weekdayShort } from '@/lib/dates'
import type { IsoDate } from '@/lib/types'

export default function WeekBars({
  days,
  values,
  goal,
  unit,
  today,
}: {
  days: IsoDate[]
  values: number[]
  goal: number
  /** Đơn vị trong chú thích: "hiệp", "phút" */
  unit: string
  today: IsoDate
}) {
  const peak = Math.max(goal, ...values, 1)
  return (
    <div className="fh-bars" role="img" aria-label={`${days.length} ngày gần nhất, mục tiêu ${goal} ${unit}/ngày`}>
      {days.map((d, i) => {
        const v = values[i] ?? 0
        const cls = v >= goal ? 'ok' : v > 0 ? 'on' : ''
        return (
          <div key={d} className={`fh-bar ${cls}${d === today ? ' is-today' : ''}`} title={`${dayMonth(d)}: ${v} ${unit}`}>
            <i style={{ height: `${Math.max(6, (v / peak) * 100)}%` }} />
            <small>{weekdayShort(d)}</small>
          </div>
        )
      })}
    </div>
  )
}
