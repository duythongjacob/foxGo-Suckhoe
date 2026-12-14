/**
 * Biểu đồ xu hướng điểm ngày (PRD-005): trục y 1–10 (một trục), chấm = điểm từng ngày, đường = trung bình trượt 7
 * ngày, ngày chưa chấm để trống (không nối qua). Một màu (--rest) — chấm nhạt, đường đậm; lưới mờ. Rê chuột / chạm →
 * đường dọc + hộp số của ngày gần nhất; phím ← → đi qua từng ngày khi biểu đồ được chọn (Tab).
 * Vẽ SVG tay, không thư viện biểu đồ (không thêm phụ thuộc). Khung SVG = bề ngang thật của thẻ (ResizeObserver), cao
 * cố định — để chữ trục luôn 11px, không phóng to theo màn rộng như khi dùng viewBox cố định. Tài liệu: docs/features/danh-gia-ngay.md.
 */
import { useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { dayMonth, weekdayShort } from '@/lib/dates'
import { levelLabel, vn1, type DayPoint } from '@/lib/dayRating'

/** Bề ngang trước khi đo được (lần vẽ đầu) */
const W0 = 720
const H = 260
const PAD = { l: 28, r: 12, t: 12, b: 26 }
const TICKS = [2, 4, 6, 8, 10]

export default function TrendChart({ points }: { points: DayPoint[] }) {
  const [hover, setHover] = useState<number | null>(null)
  const svg = useRef<SVGSVGElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const [W, setW] = useState(W0)
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const fit = () => setW(Math.max(240, Math.round(el.clientWidth)))
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const n = points.length
  const iw = W - PAD.l - PAD.r
  const ih = H - PAD.t - PAD.b
  const x = (i: number) => PAD.l + (n <= 1 ? iw / 2 : (i / (n - 1)) * iw)
  const y = (v: number) => PAD.t + ih - ((v - 1) / 9) * ih

  // đường trung bình trượt: tách đoạn khi thiếu số
  const segs: string[] = []
  let cur = ''
  points.forEach((p, i) => {
    if (p.ma7 === null) {
      if (cur) segs.push(cur)
      cur = ''
      return
    }
    cur += `${cur ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.ma7).toFixed(1)}`
  })
  if (cur) segs.push(cur)

  // nhãn trục x: mỗi nhãn ~90px, tối đa 8 mốc, luôn có ngày cuối
  const slots = Math.min(8, Math.max(2, Math.floor(iw / 90)))
  const step = Math.max(1, Math.ceil(n / slots))
  const xLabels = points.map((_, i) => i).filter((i) => (n - 1 - i) % step === 0)

  const pick = (e: PointerEvent<SVGSVGElement>) => {
    const r = svg.current?.getBoundingClientRect()
    if (!r || !n) return
    const px = ((e.clientX - r.left) / r.width) * W
    const i = Math.round(((px - PAD.l) / iw) * (n - 1))
    setHover(Math.min(n - 1, Math.max(0, i)))
  }
  const onKey = (e: KeyboardEvent<SVGSVGElement>) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    setHover((h) => Math.min(n - 1, Math.max(0, (h ?? n - 1) + (e.key === 'ArrowLeft' ? -1 : 1))))
  }

  const h = hover !== null ? points[hover] : null
  const r = n > 45 ? 3 : 4.5
  return (
    <div className="fh-dtrend" ref={box}>
      <svg
        ref={svg}
        viewBox={`0 0 ${W} ${H}`}
        width={W}
        height={H}
        className="fh-dtrend-svg"
        role="img"
        aria-label="Điểm ngày theo thời gian, thang 1 đến 10"
        tabIndex={0}
        onPointerMove={pick}
        onPointerDown={pick}
        onPointerLeave={() => setHover(null)}
        onKeyDown={onKey}
        onBlur={() => setHover(null)}
      >
        {TICKS.map((t) => (
          <g key={t}>
            <line className="grid" x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} />
            <text className="tick" x={PAD.l - 8} y={y(t) + 4} textAnchor="end">
              {t}
            </text>
          </g>
        ))}
        <line className="base" x1={PAD.l} x2={W - PAD.r} y1={y(1)} y2={y(1)} />
        {xLabels.map((i) => (
          <text
            key={i}
            className="tick"
            x={x(i)}
            y={H - 6}
            textAnchor={i === n - 1 ? 'end' : i === 0 ? 'start' : 'middle'}
          >
            {dayMonth(points[i].date)}
          </text>
        ))}
        {h && <line className="cross" x1={x(hover!)} x2={x(hover!)} y1={PAD.t} y2={y(1)} />}
        {segs.map((d) => (
          <path key={d} className="ma" d={d} />
        ))}
        {points.map((p, i) =>
          p.score === null ? null : (
            <circle
              key={p.date}
              className={`dot${i === hover ? ' is-on' : ''}`}
              cx={x(i)}
              cy={y(p.score)}
              r={i === hover ? r + 2 : r}
            />
          ),
        )}
      </svg>
      {h && (
        <div
          className="fh-dtrend-tip"
          style={{ left: `${(x(hover!) / W) * 100}%` }}
          data-side={hover! > n / 2 ? 'left' : 'right'}
          role="status"
        >
          <b>
            {weekdayShort(h.date)}, {dayMonth(h.date)}
          </b>
          {h.score === null ? (
            <span className="fh-muted">Chưa chấm</span>
          ) : (
            <span>
              Điểm {vn1(h.score)}/10 · {levelLabel(h.score)}
            </span>
          )}
          {h.ma7 !== null && <span className="fh-muted">TB 7 ngày {vn1(h.ma7)}</span>}
        </div>
      )}
    </div>
  )
}
