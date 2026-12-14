/**
 * Nhật ký `#/nhat-ky` (PRD-000 mục 3.6): mỗi ngày ghi nhanh giờ ngủ – dậy, số ly nước, cân nặng, tâm trạng 1–5, ghi
 * chú (mọi ô tùy chọn) — mục tiêu ≤ 30 giây mỗi tối. Lùi / tới ngày để ghi bù. Biểu đồ 7 / 30 ngày: giờ ngủ, nước,
 * tâm trạng (cột), cân nặng (đường). Chỉ hiển thị số anh tự ghi — không chấm điểm, không chẩn đoán.
 * Cần đăng nhập để lưu (dữ liệu nhạy cảm, UserProvider.saveJournal). Hàm thuần: lib/journal.ts.
 * Tài liệu: docs/features/nhat-ky.md.
 */
import { LeftOutlined, MinusOutlined, PlusOutlined, RightOutlined, SaveOutlined } from '@ant-design/icons'
import { App, Button, Input, InputNumber, Segmented, Tooltip } from 'antd'
import { useEffect, useMemo, useState } from 'react'
import { useHashParam } from '@/app/hooks'
import { useUser } from '@/app/userContext'
import DayRating from '@/components/DayRating'
import MedicalNote from '@/components/MedicalNote'
import PageHeader from '@/components/PageHeader'
import { addDays, dateVN, dayMonth, lastNDays, weekdayShort } from '@/lib/dates'
import { journalMood, toLevel, dayScore, withRating } from '@/lib/dayRating'
import { average, cleanEntry, hasData, MOODS, series, sleepHours } from '@/lib/journal'
import type { IsoDate, JournalEntry } from '@/lib/types'

type Draft = Partial<JournalEntry> & { date: IsoDate }

/** Biểu đồ cột nhỏ cho một chỉ số (thiếu số liệu → cột rỗng) */
function MiniBars({
  days,
  values,
  max,
  unit,
}: {
  days: IsoDate[]
  values: (number | null)[]
  max: number
  unit: string
}) {
  return (
    <div className={`fh-mini${days.length > 10 ? ' is-dense' : ''}`}>
      {days.map((d, i) => {
        const v = values[i]
        return (
          <span
            key={d}
            title={`${dayMonth(d)}: ${v ?? '—'}${v !== null ? ` ${unit}` : ''}`}
            className={v === null ? 'is-empty' : undefined}
          >
            <i style={{ height: `${v === null ? 0 : Math.max(6, (v / max) * 100)}%` }} />
          </span>
        )
      })}
    </div>
  )
}

/** Đường cân nặng (chỉ nối các ngày có ghi) */
function WeightLine({ values }: { values: (number | null)[] }) {
  const pts = values
    .map((v, i) => [i, v] as const)
    .filter((p): p is readonly [number, number] => p[1] !== null)
  if (pts.length < 2)
    return <p className="fh-muted fh-small">Ghi cân nặng ít nhất 2 ngày để thấy xu hướng.</p>
  const ys = pts.map((p) => p[1])
  const lo = Math.min(...ys) - 0.5
  const hi = Math.max(...ys) + 0.5
  const W = 300
  const H = 80
  const x = (i: number) => (i / Math.max(1, values.length - 1)) * (W - 8) + 4
  const y = (v: number) => H - 6 - ((v - lo) / (hi - lo)) * (H - 12)
  return (
    <svg
      className="fh-line"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Cân nặng từ ${ys[0]} tới ${ys[ys.length - 1]} kg`}
    >
      <polyline points={pts.map(([i, v]) => `${x(i)},${y(v)}`).join(' ')} />
      {pts.map(([i, v]) => (
        <circle key={i} cx={x(i)} cy={y(v)} r="2.6">
          <title>{`${v} kg`}</title>
        </circle>
      ))}
    </svg>
  )
}

export default function JournalPage() {
  const { message } = App.useApp()
  const { today, journal, saveJournal, user } = useUser()
  // `#/nhat-ky?ngay=2026-12-10` (tìm kiếm ghi chú PRD-007) → mở thẳng ngày đó (không quá hôm nay)
  const ngay = useHashParam('ngay')
  const okDay = (d: string | null): d is string => !!d && /^\d{4}-\d{2}-\d{2}$/.test(d) && d <= today
  const [date, setDate] = useState(() => (okDay(ngay) ? ngay : today))
  useEffect(() => {
    if (okDay(ngay)) setDate(ngay)
    // chỉ khi tham số đổi
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ngay])
  const [draft, setDraft] = useState<Draft>({ date: today })
  const [saving, setSaving] = useState(false)
  const [range, setRange] = useState<7 | 30>(7)

  // đổi ngày / dữ liệu ngày đó về từ máy khác → nạp lại ô nhập
  const saved = journal.get(date)
  useEffect(() => setDraft(saved ? { ...saved } : { date }), [date, saved])

  const set = (patch: Partial<JournalEntry>) => setDraft((d) => ({ ...d, ...patch }))
  const hours = sleepHours(draft.sleepFrom, draft.sleepTo)
  const changed =
    JSON.stringify(cleanEntry(draft, 0)) !==
    JSON.stringify(saved ? cleanEntry(saved, 0) : cleanEntry({ date }, 0))

  const days = useMemo(() => lastNDays(today, range), [today, range])
  const sleep = series(journal, days, (e) => sleepHours(e.sleepFrom, e.sleepTo))
  const water = series(journal, days, (e) => e.waterCups)
  // tâm trạng: số chọn tay, chưa chọn → mức quy đổi từ đánh giá ngày (PRD-005)
  const mood = series(journal, days, (e) => journalMood(e)?.v)
  const weight = series(journal, days, (e) => e.weightKg)

  const save = async () => {
    setSaving(true)
    const ok = await saveJournal(cleanEntry(draft, Date.now()))
    setSaving(false)
    if (ok) message.success(`Đã lưu nhật ký ${date === today ? 'hôm nay' : dateVN(date)}`)
  }

  return (
    <div className="fh-page">
      <PageHeader
        title="Nhật ký"
        lead="Ghi nhanh mỗi tối — giấc ngủ, nước, cân nặng, tâm trạng. Ô nào không cần thì bỏ trống."
      />

      <div className="fh-train-grid">
        <section className="fh-card fh-journal" aria-label="Ghi nhật ký">
          <div className="fh-day-nav">
            <Tooltip title="Ngày trước">
              <Button
                shape="circle"
                icon={<LeftOutlined />}
                aria-label="Ngày trước"
                onClick={() => setDate(addDays(date, -1))}
              />
            </Tooltip>
            <b>
              {date === today ? 'Hôm nay' : `${weekdayShort(date)}, ${dateVN(date)}`}
              {hasData(saved) && <span className="fh-muted fh-small"> · đã ghi</span>}
            </b>
            <Tooltip title="Ngày sau">
              <Button
                shape="circle"
                icon={<RightOutlined />}
                aria-label="Ngày sau"
                disabled={date >= today}
                onClick={() => setDate(addDays(date, 1))}
              />
            </Tooltip>
          </div>

          <div className="fh-field">
            <span>Giấc ngủ</span>
            <div className="fh-sleep">
              <label>
                Đi ngủ
                <Input
                  type="time"
                  value={draft.sleepFrom ?? ''}
                  onChange={(e) => set({ sleepFrom: e.target.value || undefined })}
                />
              </label>
              <label>
                Thức dậy
                <Input
                  type="time"
                  value={draft.sleepTo ?? ''}
                  onChange={(e) => set({ sleepTo: e.target.value || undefined })}
                />
              </label>
              <b className="fh-sleep-h">{hours !== null ? `${hours} giờ` : '—'}</b>
            </div>
          </div>

          <div className="fh-field">
            <span>Nước (ly ~250 ml)</span>
            <div className="fh-stepper">
              <Button
                shape="circle"
                icon={<MinusOutlined />}
                aria-label="Bớt một ly"
                disabled={!draft.waterCups}
                onClick={() => set({ waterCups: Math.max(0, (draft.waterCups ?? 0) - 1) })}
              />
              <b aria-live="polite">{draft.waterCups ?? 0}</b>
              <Button
                shape="circle"
                icon={<PlusOutlined />}
                aria-label="Thêm một ly"
                onClick={() => set({ waterCups: Math.min(30, (draft.waterCups ?? 0) + 1) })}
              />
              <span className="fh-cups" aria-hidden>
                {Array.from({ length: Math.min(12, draft.waterCups ?? 0) }, (_, i) => (
                  <i key={i} />
                ))}
              </span>
            </div>
          </div>

          <div className="fh-field">
            <span>Cân nặng</span>
            <InputNumber
              min={20}
              max={300}
              step={0.1}
              precision={1}
              suffix="kg"
              value={draft.weightKg ?? null}
              onChange={(v) => set({ weightKg: typeof v === 'number' ? v : undefined })}
              aria-label="Cân nặng (kg)"
            />
          </div>

          <div className="fh-field">
            <span>Hôm nay thế nào? (1–10)</span>
            <DayRating value={draft} onChange={(p) => setDraft((d) => withRating(d, d.date, p))} />
          </div>

          <div className="fh-field">
            <span>
              Tâm trạng
              {!draft.mood && dayScore(draft) !== null && (
                <small className="fh-muted"> · tự tính từ điểm ngày, bấm để chọn tay</small>
              )}
            </span>
            <div className="fh-moods" role="radiogroup" aria-label="Tâm trạng">
              {MOODS.map((m) => (
                <button
                  key={m.v}
                  type="button"
                  role="radio"
                  aria-checked={draft.mood === m.v}
                  className={`fh-mood${draft.mood === m.v ? ' is-on' : ''}${
                    !draft.mood && dayScore(draft) !== null && toLevel(dayScore(draft)!) === m.v
                      ? ' is-auto'
                      : ''
                  }`}
                  onClick={() => set({ mood: draft.mood === m.v ? undefined : m.v })}
                >
                  <i data-v={m.v} aria-hidden />
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="fh-field">
            <span>Ghi chú</span>
            <Input.TextArea
              value={draft.note ?? ''}
              maxLength={1000}
              autoSize={{ minRows: 2, maxRows: 6 }}
              placeholder="Hôm nay thấy thế nào…"
              onChange={(e) => set({ note: e.target.value })}
            />
          </div>

          <Button
            type="primary"
            icon={<SaveOutlined />}
            loading={saving}
            disabled={!changed}
            onClick={save}
            block
          >
            {user ? 'Lưu nhật ký' : 'Đăng nhập để lưu'}
          </Button>
        </section>

        <aside className="fh-side">
          <div className="fh-card">
            <div className="fh-card-head">
              <h3 className="fh-h3">Xu hướng</h3>
              <Segmented<7 | 30>
                size="small"
                value={range}
                onChange={setRange}
                options={[
                  { value: 7, label: '7 ngày' },
                  { value: 30, label: '30 ngày' },
                ]}
              />
            </div>
            <div className="fh-trend">
              <div>
                <span>Giấc ngủ</span>
                <b>{average(sleep) ?? '—'} giờ</b>
                <MiniBars days={days} values={sleep} max={10} unit="giờ" />
              </div>
              <div>
                <span>Nước</span>
                <b>{average(water) ?? '—'} ly</b>
                <MiniBars
                  days={days}
                  values={water}
                  max={Math.max(8, ...water.map((v) => v ?? 0))}
                  unit="ly"
                />
              </div>
              <div>
                <span>Tâm trạng</span>
                <b>{average(mood) ?? '—'}/5</b>
                <MiniBars days={days} values={mood} max={5} unit="/5" />
              </div>
              <div>
                <span>Cân nặng</span>
                <b>{weight.filter((v) => v !== null).slice(-1)[0] ?? '—'} kg</b>
                <WeightLine values={weight} />
              </div>
            </div>
            <p className="fh-muted fh-small">Số trung bình tính trên các ngày có ghi.</p>
          </div>
        </aside>
      </div>

      <MedicalNote text="Mất ngủ kéo dài, sụt / tăng cân nhanh không rõ lý do, buồn chán nhiều ngày → nên gặp bác sĩ." />
    </div>
  )
}
