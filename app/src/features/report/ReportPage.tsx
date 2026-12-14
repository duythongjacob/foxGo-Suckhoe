/**
 * Báo cáo đánh giá ngày `#/danh-gia` (PRD-005 mục 3.3) — xu hướng 7 / 30 / 90 ngày:
 *  - 4 ô số: điểm trung bình kỳ (+ mức quy đổi), so với kỳ trước cùng độ dài, số ngày đã chấm, ngày cao / thấp nhất.
 *  - Biểu đồ xu hướng (components/TrendChart.tsx): chấm từng ngày + đường trung bình trượt 7 ngày.
 *  - Từng tiêu chí: trung bình, chênh kỳ trước, biểu đồ nhỏ cùng thang 1–10 (căng thẳng giữ chiều gốc, thấp = tốt).
 *  - Phân bố 5 mức (dải màu một sắc nhạt → đậm) + bảng số từng ngày (xem dạng bảng).
 * Chỉ để tự theo dõi, không chẩn đoán. Dữ liệu: Nhật ký (UserProvider, 90 ngày). Hàm thuần: lib/dayRating.ts.
 * Tài liệu: docs/features/danh-gia-ngay.md.
 */
import { ArrowDownOutlined, ArrowUpOutlined, TableOutlined } from '@ant-design/icons'
import { Segmented } from 'antd'
import { useMemo, useState } from 'react'
import { useUser } from '@/app/userContext'
import EmptyState from '@/components/EmptyState'
import MedicalNote from '@/components/MedicalNote'
import PageHeader from '@/components/PageHeader'
import TrendChart from '@/components/TrendChart'
import { dayMonth, weekdayShort } from '@/lib/dates'
import {
  CRITERIA,
  dayScore,
  LEVELS,
  levelLabel,
  rangeDays,
  signed,
  summarize,
  toLevel,
  trend,
  vn1,
  type RangeDays,
} from '@/lib/dayRating'
import { href } from '@/lib/route'

const RANGES: RangeDays[] = [7, 30, 90]

const NOTE =
  'Chỉ để bạn tự theo dõi, không phải đánh giá y khoa. Buồn, mệt hoặc căng thẳng kéo dài trên 2 tuần → nên nói chuyện ' +
  'với bác sĩ / chuyên gia tâm lý; khẩn cấp gọi 115.'

/** Biểu đồ nhỏ một tiêu chí, thang 1–10, ngày thiếu để trống */
function Spark({ values }: { values: (number | null)[] }) {
  const W = 160
  const H = 36
  const n = values.length
  const x = (i: number) => (n <= 1 ? W / 2 : 3 + (i / (n - 1)) * (W - 6))
  const y = (v: number) => H - 3 - ((v - 1) / 9) * (H - 6)
  let d = ''
  let open = false
  values.forEach((v, i) => {
    if (v === null) {
      open = false
      return
    }
    d += `${open ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`
    open = true
  })
  const last = values.reduce<number | null>((a, v, i) => (v !== null ? i : a), null)
  return (
    <svg className="fh-spark" viewBox={`0 0 ${W} ${H}`} aria-hidden>
      <line x1="0" x2={W} y1={y(5.5)} y2={y(5.5)} className="mid" />
      <path d={d} />
      {last !== null && <circle cx={x(last)} cy={y(values[last]!)} r="2.5" />}
    </svg>
  )
}

/** Chênh lệch với kỳ trước: mũi tên + chữ (không tô màu tốt / xấu — thang căng thẳng ngược) */
function Delta({ v, reverse }: { v: number | null; reverse?: boolean }) {
  if (v === null) return <span className="fh-muted fh-small">chưa có kỳ trước</span>
  if (v === 0) return <span className="fh-muted fh-small">bằng kỳ trước</span>
  const better = reverse ? v < 0 : v > 0
  return (
    <span className="fh-delta fh-small">
      {v > 0 ? <ArrowUpOutlined aria-hidden /> : <ArrowDownOutlined aria-hidden />}
      {signed(v)} so với kỳ trước{better ? ' · tốt hơn' : ''}
    </span>
  )
}

export default function ReportPage() {
  const { today, journal, ready } = useUser()
  const [n, setN] = useState<RangeDays>(30)
  const [table, setTable] = useState(false)
  const s = useMemo(() => summarize(journal, today, n), [journal, today, n])
  const pts = useMemo(() => trend(journal, today, n), [journal, today, n])
  const days = useMemo(() => rangeDays(today, n).reverse(), [today, n])
  const totalLv = s.levels.reduce((a, b) => a + b, 0)

  return (
    <div className="fh-page">
      <PageHeader
        title="Đánh giá ngày"
        lead="Điểm mỗi ngày từ 4 tiêu chí 1–10 — xem mình đang đi lên hay đi xuống."
        extra={
          <Segmented
            value={n}
            onChange={(v) => setN(v as RangeDays)}
            options={RANGES.map((r) => ({ value: r, label: `${r} ngày` }))}
            aria-label="Khoảng thời gian"
          />
        }
      />

      {ready && s.rated === 0 ? (
        <section className="fh-card">
          <EmptyState
            title={`Chưa có ngày nào được chấm trong ${n} ngày qua`}
            text="Chấm “Hôm nay thế nào?” ở trang Hôm nay hoặc Nhật ký — mỗi ngày chừng 10 giây."
            action={
              <a className="fh-link" href={href('home')}>
                Chấm hôm nay
              </a>
            }
          />
        </section>
      ) : (
        <>
          <div className="fh-kpis">
            <div className="fh-card fh-kpi">
              <span className="fh-kpi-label">Điểm trung bình</span>
              <b className="fh-kpi-value">
                {s.avg === null ? '—' : vn1(s.avg)}
                <small>/10</small>
              </b>
              {s.avg !== null && (
                <span className={`fh-level is-l${toLevel(s.avg)}`}>{levelLabel(s.avg)}</span>
              )}
            </div>
            <div className="fh-card fh-kpi">
              <span className="fh-kpi-label">So với {n} ngày trước</span>
              <b className="fh-kpi-value">{s.delta === null ? '—' : signed(s.delta)}</b>
              <span className="fh-muted fh-small">
                {s.prevAvg === null ? 'kỳ trước chưa có điểm' : `kỳ trước ${vn1(s.prevAvg)}/10`}
              </span>
            </div>
            <div className="fh-card fh-kpi">
              <span className="fh-kpi-label">Ngày đã chấm</span>
              <b className="fh-kpi-value">
                {s.rated}
                <small>/{n}</small>
              </b>
              <span className="fh-muted fh-small">{Math.round((s.rated / n) * 100)}% số ngày</span>
            </div>
            <div className="fh-card fh-kpi">
              <span className="fh-kpi-label">Cao nhất · thấp nhất</span>
              <b className="fh-kpi-value">
                {s.best ? vn1(s.best.score) : '—'}
                <small> · {s.worst ? vn1(s.worst.score) : '—'}</small>
              </b>
              <span className="fh-muted fh-small">
                {s.best && s.worst
                  ? `${weekdayShort(s.best.date)} ${dayMonth(s.best.date)} · ${weekdayShort(s.worst.date)} ${dayMonth(s.worst.date)}`
                  : ''}
              </span>
            </div>
          </div>

          <section className="fh-card" aria-labelledby="rp-trend">
            <div className="fh-card-head">
              <h3 id="rp-trend" className="fh-h3">
                Xu hướng điểm ngày
              </h3>
              <div className="fh-legend" aria-hidden>
                <span>
                  <i className="is-dot" /> Điểm ngày
                </span>
                <span>
                  <i className="is-line" /> Trung bình 7 ngày
                </span>
              </div>
            </div>
            <TrendChart points={pts} />
          </section>

          <div className="fh-report-cols">
            <section className="fh-card" aria-labelledby="rp-crit">
              <h3 id="rp-crit" className="fh-h3">
                Từng tiêu chí
              </h3>
              <ul className="fh-crit">
                {s.criteria.map((c) => {
                  const cr = CRITERIA.find((x) => x.key === c.key)!
                  return (
                    <li key={c.key}>
                      <div>
                        <b>{cr.label}</b>
                        <span className="fh-muted fh-small">{cr.reverse ? 'thấp = tốt' : 'cao = tốt'}</span>
                      </div>
                      <span className="fh-crit-avg">{c.avg === null ? '—' : vn1(c.avg)}</span>
                      <Spark values={c.values} />
                      <Delta v={c.delta} reverse={cr.reverse} />
                    </li>
                  )
                })}
              </ul>
            </section>

            <section className="fh-card" aria-labelledby="rp-lv">
              <h3 id="rp-lv" className="fh-h3">
                Phân bố mức
              </h3>
              <div
                className="fh-lvbar"
                role="img"
                aria-label={LEVELS.map((l, i) => `${l} ${s.levels[i]} ngày`).join(', ')}
              >
                {s.levels.map((c, i) =>
                  c ? (
                    <span
                      key={i}
                      className={`is-l${i + 1}`}
                      style={{ flexGrow: c }}
                      title={`${LEVELS[i]}: ${c} ngày`}
                    />
                  ) : null,
                )}
              </div>
              <ul className="fh-lvlist">
                {[...LEVELS].reverse().map((l, k) => {
                  const i = 4 - k
                  return (
                    <li key={l}>
                      <i className={`is-l${i + 1}`} aria-hidden />
                      <span>{l}</span>
                      <span className="fh-muted">
                        {i * 2 + 1}–{i * 2 + 2}
                      </span>
                      <b>{s.levels[i]}</b>
                      <span className="fh-muted">
                        {totalLv ? Math.round((s.levels[i] / totalLv) * 100) : 0}%
                      </span>
                    </li>
                  )
                })}
              </ul>
            </section>
          </div>

          <section className="fh-card" aria-labelledby="rp-table">
            <div className="fh-card-head">
              <h3 id="rp-table" className="fh-h3">
                Số liệu từng ngày
              </h3>
              <button
                type="button"
                className="fh-pill"
                onClick={() => setTable((t) => !t)}
                aria-expanded={table}
              >
                <TableOutlined /> <span>{table ? 'Ẩn bảng' : 'Xem bảng'}</span>
              </button>
            </div>
            {table && (
              <div className="fh-table-wrap">
                <table className="fh-table">
                  <thead>
                    <tr>
                      <th>Ngày</th>
                      {CRITERIA.map((c) => (
                        <th key={c.key}>{c.label}</th>
                      ))}
                      <th>Điểm</th>
                      <th>Mức</th>
                    </tr>
                  </thead>
                  <tbody>
                    {days.map((d) => {
                      const e = journal.get(d)
                      const sc = dayScore(e)
                      return (
                        <tr key={d} className={sc === null ? 'is-empty' : undefined}>
                          <td>
                            {weekdayShort(d)} {dayMonth(d)}
                          </td>
                          {CRITERIA.map((c) => (
                            <td key={c.key}>{e?.[c.key] ?? '—'}</td>
                          ))}
                          <td>
                            <b>{sc === null ? '—' : vn1(sc)}</b>
                          </td>
                          <td>{sc === null ? '' : levelLabel(sc)}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
      <MedicalNote text={NOTE} />
    </div>
  )
}
