/**
 * Tập trung & nghỉ `#/tap-trung` (PRD-000 mục 3.4) — chép từ FoxGo Mind FM-030 (Pomodoro, trọng tâm là NGHỈ đúng lúc):
 *  - Vòng đếm ngược + 3 pha (tập trung / nghỉ ngắn / nghỉ dài), ô "Đang làm gì…" tùy chọn.
 *  - Pha nghỉ: thẻ gợi ý nghỉ đúng cách (rời màn hình, cử động) — lib/focus.ts BREAK_TIPS.
 *  - Pha nghỉ: thẻ "Nghỉ mắt 20-20-20" (PRD-004) — 1 chạm mở bài 30 giây / 2 phút (gợi ý 2 phút khi nghỉ dài), số
 *    lần nghỉ mắt hôm nay; cài đặt có công tắc nhắc nghỉ mắt giữa phiên (app/FocusTimer.tsx).
 *  - Giới hạn lành mạnh mỗi ngày: gần chạm → nhắc nhẹ; vượt → khuyên dừng hẳn.
 *  - 7 ngày gần nhất (phút tập trung, vạch giới hạn) + cài đặt.
 * Khác Mind: phiên đủ giờ còn ghi thành phiên tập `focus` (Hôm nay, chuỗi ngày — app/FocusTimer.tsx); khung trang
 * theo Fox.SứcKhỏe. Đồng hồ chạy ngầm ở app/FocusTimer.tsx; viên đồng hồ trên thanh trên ở app/FocusClock.tsx.
 * Tài liệu: docs/features/tap-trung.md.
 */
import {
  CaretRightOutlined,
  EyeOutlined,
  PauseOutlined,
  ReloadOutlined,
  StepForwardOutlined,
} from '@ant-design/icons'
import { Alert, Input, InputNumber, Segmented, Switch } from 'antd'
import type { ReactNode } from 'react'
import { AmbientInline } from '@/app/AmbientButton'
import { openEyes, useEyesLog } from '@/app/eyesStore'
import { setFocus, setFocusSettings, useFocus, useFocusLog, useFocusSettings, useNow } from '@/app/focusStore'
import { useUser } from '@/app/userContext'
import EyeIcon from '@/components/EyeIcon'
import PageHeader from '@/components/PageHeader'
import { fromIso, WEEKDAY } from '@/lib/dates'
import {
  breakTip,
  capLevel,
  choosePhase,
  hm,
  isActive,
  isRunning,
  lastDays,
  leftMs,
  mmss,
  nextAfter,
  pause,
  PHASE_LABEL,
  progress,
  start,
  type FocusSettings,
  type Phase,
} from '@/lib/focus'

const PHASES: Phase[] = ['focus', 'short', 'long']

/** Thẻ nghỉ mắt trong pha nghỉ (PRD-004 mục 3.1) — nghỉ dài thì bài 2 phút là nút chính */
function EyeCard({ long, count }: { long: boolean; count: number }) {
  return (
    <div className="fh-eye-card" role="group" aria-label="Nghỉ mắt 20-20-20">
      <EyeIcon look="far" size={56} />
      <div className="fh-eye-card-text">
        <b>Nghỉ mắt 20-20-20</b>
        <span>Nhìn xa khoảng 6 mét trong 20 giây rồi chớp mắt chậm.</span>
        {count > 0 && <span className="fh-muted fh-small">Đã nghỉ mắt {count} lần hôm nay.</span>}
      </div>
      <div className="fh-eye-card-ctl">
        <button
          type="button"
          className={`fh-pill${long ? '' : ' primary'}`}
          onClick={() => openEyes('quick')}
        >
          <EyeOutlined /> <span>30 giây</span>
        </button>
        <button type="button" className={`fh-pill${long ? ' primary' : ''}`} onClick={() => openEyes('long')}>
          <span>2 phút</span>
        </button>
      </div>
    </div>
  )
}

/** Vòng tiến độ SVG (mảnh, kiểu đồng hồ) */
function Ring({ value, phase, children }: { value: number; phase: Phase; children: ReactNode }) {
  const r = 92
  const c = 2 * Math.PI * r
  return (
    <div className={`fh-fc-ring is-${phase === 'focus' ? 'focus' : 'break'}`}>
      <svg viewBox="0 0 200 200" aria-hidden>
        <circle cx="100" cy="100" r={r} className="fh-fc-track" />
        <circle
          cx="100"
          cy="100"
          r={r}
          className="fh-fc-bar"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - Math.min(1, Math.max(0, value)))}
        />
      </svg>
      <div className="fh-fc-center">{children}</div>
    </div>
  )
}

/** Một ô số trong cài đặt */
function Num({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  onChange: (v: number) => void
}) {
  return (
    <label className="fh-fc-set">
      <span>{label}</span>
      <InputNumber
        size="small"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(v) => typeof v === 'number' && onChange(v)}
        aria-label={label}
      />
    </label>
  )
}

export default function FocusPage() {
  const { today } = useUser()
  const p = useFocus()
  const cfg = useFocusSettings()
  const log = useFocusLog()
  const eyes = useEyesLog()[today] ?? 0
  const running = isRunning(p)
  const now = useNow(running)
  const todayMin = log[today] ?? 0
  const level = capLevel(todayMin, cfg)
  const week = lastDays(log, today)
  const peak = Math.max(cfg.dailyCap, ...week.map((d) => d.min), 1)
  const onBreak = p.phase !== 'focus'
  const tip = breakTip(p.phase, p.done + fromIso(today).getDate())

  const setCfg = (part: Partial<FocusSettings>) => {
    const next = { ...cfg, ...part }
    setFocusSettings(next)
    // đang nghỉ yên (chưa chạy) → áp thời lượng mới ngay cho phiên sắp tới
    if (!isActive(p)) setFocus({ ...p, durationMin: next[p.phase] })
  }

  return (
    <div className="fh-page">
      <PageHeader
        title="Tập trung"
        lead={
          todayMin
            ? `Hôm nay đã tập trung ${hm(todayMin)}.`
            : 'Tập trung từng phiên, nghỉ cho thật — não cần nhịp nghỉ để giữ sức.'
        }
      />

      {level === 'over' && (
        <Alert
          type="warning"
          showIcon
          className="fh-fc-alert"
          message={`Bạn đã tập trung ${hm(todayMin)} hôm nay — vượt mức ${hm(cfg.dailyCap)} bạn đặt.`}
          description="Làm thêm lúc mệt thường kém chất lượng. Dừng ở đây, đi lại, ăn uống, ngủ đủ — mai đầu óc sẽ sáng hơn."
        />
      )}
      {level === 'near' && !onBreak && (
        <Alert
          type="info"
          showIcon
          className="fh-fc-alert"
          message="Sắp chạm giới hạn trong ngày — phiên này có thể là phiên cuối."
        />
      )}

      <div className="fh-train-grid">
        <section className="fh-card fh-fc-main" aria-label="Đồng hồ tập trung">
          <Segmented
            block
            value={p.phase}
            onChange={(v) => setFocus(choosePhase(p, v as Phase, cfg))}
            options={PHASES.map((x) => ({ value: x, label: PHASE_LABEL[x] }))}
            aria-label="Chọn pha"
          />
          <Ring value={progress(p, now)} phase={p.phase}>
            <div className="fh-fc-big">{mmss(leftMs(p, now))}</div>
            <div className="fh-fc-sub">
              {PHASE_LABEL[p.phase]}
              {!running && isActive(p) && ' · tạm dừng'}
            </div>
          </Ring>

          {/* chấm phiên trong chu kỳ: ●●○○ = đã xong 2/4 phiên trước nghỉ dài */}
          <ol className="fh-fc-rounds" aria-label={`Đã xong ${p.done}/${cfg.rounds} phiên trước nghỉ dài`}>
            {Array.from({ length: cfg.rounds }, (_, i) => (
              <li key={i} className={i < p.done ? 'is-done' : undefined} />
            ))}
          </ol>

          {!onBreak && (
            <Input
              className="fh-fc-topic"
              value={p.topic}
              maxLength={120}
              placeholder="Đang làm gì… (không bắt buộc)"
              aria-label="Đang làm gì"
              onChange={(e) => setFocus({ ...p, topic: e.target.value })}
            />
          )}

          <div className="fh-fc-actions">
            <button
              type="button"
              className="fh-pill"
              onClick={() => setFocus(choosePhase(p, p.phase, cfg))}
              aria-label="Đặt lại"
              disabled={!isActive(p)}
            >
              <ReloadOutlined /> <span>Đặt lại</span>
            </button>
            {running ? (
              <button
                type="button"
                className="fh-pill primary"
                onClick={() => setFocus(pause(p, Date.now()))}
              >
                <PauseOutlined /> <span>Tạm dừng</span>
              </button>
            ) : (
              <button
                type="button"
                className="fh-pill primary"
                onClick={() => setFocus(start(p, Date.now()))}
              >
                <CaretRightOutlined /> <span>{isActive(p) ? 'Tiếp tục' : 'Bắt đầu'}</span>
              </button>
            )}
            <button
              type="button"
              className="fh-pill"
              onClick={() => setFocus(nextAfter(p, cfg))}
              aria-label="Bỏ qua sang pha kế"
            >
              <StepForwardOutlined /> <span>Bỏ qua</span>
            </button>
          </div>

          {onBreak ? (
            <>
              <EyeCard long={p.phase === 'long'} count={eyes} />
              <div className="fh-fc-tip" role="note">
                <b>{tip.title}</b>
                <span>{tip.text}</span>
              </div>
            </>
          ) : (
            <div className="fh-fc-hint">
              <AmbientInline />
              {eyes > 0 && <span className="fh-muted fh-small">Đã nghỉ mắt {eyes} lần hôm nay.</span>}
            </div>
          )}
        </section>

        <aside className="fh-side">
          <section className="fh-card" aria-labelledby="fc-week">
            <h3 id="fc-week" className="fh-h3">
              7 ngày gần đây
            </h3>
            <div className="fh-fc-bars">
              <span className="fh-fc-cap" style={{ bottom: `${(cfg.dailyCap / peak) * 100}%` }} aria-hidden />
              {week.map((d) => (
                <span
                  key={d.date}
                  className={`fh-fc-col${d.date === today ? ' is-today' : ''}${d.min > cfg.dailyCap ? ' is-over' : ''}`}
                  title={`${d.date}: ${hm(d.min)}`}
                >
                  <span style={{ height: `${(d.min / peak) * 100}%` }} />
                </span>
              ))}
            </div>
            <ol className="fh-fc-days" aria-label="Phút tập trung 7 ngày gần đây">
              {week.map((d) => (
                <li key={d.date} className={d.date === today ? 'is-today' : undefined}>
                  <small>{WEEKDAY[fromIso(d.date).getDay()]}</small>
                  <span className="sr-only">{hm(d.min)}</span>
                </li>
              ))}
            </ol>
            <p className="fh-muted fh-small">Vạch ngang = giới hạn {hm(cfg.dailyCap)}/ngày.</p>
          </section>

          <section className="fh-card" aria-labelledby="fc-set">
            <h3 id="fc-set" className="fh-h3">
              Cài đặt
            </h3>
            <div className="fh-fc-sets">
              <Num
                label="Tập trung (phút)"
                value={cfg.focus}
                min={5}
                max={90}
                onChange={(v) => setCfg({ focus: v })}
              />
              <Num
                label="Nghỉ ngắn (phút)"
                value={cfg.short}
                min={1}
                max={30}
                onChange={(v) => setCfg({ short: v })}
              />
              <Num
                label="Nghỉ dài (phút)"
                value={cfg.long}
                min={5}
                max={60}
                onChange={(v) => setCfg({ long: v })}
              />
              <Num
                label="Số phiên trước nghỉ dài"
                value={cfg.rounds}
                min={2}
                max={8}
                onChange={(v) => setCfg({ rounds: v })}
              />
              <Num
                label="Giới hạn mỗi ngày (phút)"
                value={cfg.dailyCap}
                min={30}
                max={600}
                step={30}
                onChange={(v) => setCfg({ dailyCap: v })}
              />
              <label className="fh-fc-set">
                <span>Âm báo hết giờ</span>
                <Switch size="small" checked={cfg.sound} onChange={(v) => setCfg({ sound: v })} />
              </label>
              <label className="fh-fc-set">
                <span>
                  Nhắc nghỉ mắt mỗi 20 phút
                  <small className="fh-muted fh-fc-set-note">
                    Khi phiên tập trung từ 30 phút, đồng hồ vẫn chạy
                  </small>
                </span>
                <Switch size="small" checked={cfg.eyeNudge} onChange={(v) => setCfg({ eyeNudge: v })} />
              </label>
            </div>
          </section>
        </aside>
      </div>
    </div>
  )
}
