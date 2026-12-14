/**
 * Trang Thở & Thiền `#/tho` (PRD-000 mục 3.3):
 *  - Thở có nhịp: hộp 4-4-4-4, 4-7-8, thở bụng 4/6 — quả cầu phồng khi hít / giữ, xẹp khi thở ra (máy nhịp).
 *  - Thiền hẹn giờ 5/10/15/20 phút: 1 tiếng chuông lúc bắt đầu, 3 tiếng lúc kết thúc, tùy chọn chuông mỗi 1 / 5 phút.
 *    Chuông kêu thì nhạc thư giãn tự nhỏ lại (app/chime.ts → ambient.duck).
 *  - Thả lỏng (PRD-002): thả lỏng cơ tiến dần, quét cơ thể, 5-4-3-2-1 — RelaxTrainer.tsx (nạp lười).
 * Nút "Bật nhạc" ngay dưới đồng hồ (AmbientInline). Mục tiêu "phút thư giãn" = thở + thiền. Tài liệu:
 * docs/features/tho-thien.md.
 */
import { CaretRightOutlined, PauseOutlined, ReloadOutlined } from '@ant-design/icons'
import { Segmented, Tooltip } from 'antd'
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { AmbientInline } from '@/app/AmbientButton'
import { bell, buzz, chime, tick } from '@/app/chime'
import { useHashParam } from '@/app/hooks'
import { useSettings } from '@/app/settingsStore'
import { useRhythm, useSaveOnLeave } from '@/app/useRhythm'
import { useUser } from '@/app/userContext'
import MedicalNote from '@/components/MedicalNote'
import PageHeader from '@/components/PageHeader'
import RhythmStage from '@/components/RhythmStage'
import WeekBars from '@/components/WeekBars'
import { mmss } from '@/lib/ambient'
import { lastNDays } from '@/lib/dates'
import { BREATHS, findBreath, MEDITATE_INTERVALS, MEDITATE_MINUTES, type Exercise } from '@/lib/exercises'
import { PHASE_FULL, phaseText, totalSec, type RhythmProgram } from '@/lib/rhythm'
import { RELAX_NAMES, STRESS_SAFETY, stressDrops } from '@/lib/relax'
import { calmSeries, minutesText } from '@/lib/sessions'

type Mode = 'breath' | 'meditate' | 'relax'

const RelaxTrainer = lazy(() => import('./RelaxTrainer'))

/** Thẻ bên phải: phút thư giãn hôm nay + 7 ngày */
function CalmStats({ relax }: { relax: boolean }) {
  const { today, byDay, goals, sessions } = useUser()
  const drops = useMemo(() => stressDrops(sessions), [sessions])
  const days = useMemo(() => lastNDays(today, 7), [today])
  const series = useMemo(() => calmSeries(byDay, days), [byDay, days])
  const sec = byDay.get(today)?.calmSec ?? 0
  return (
    <aside className="fh-side">
      <div className="fh-card fh-goal">
        <div>
          <b>{minutesText(sec)}</b>
          <p>thở & thiền hôm nay · mục tiêu {goals.calmMin} phút</p>
        </div>
      </div>
      <div className="fh-card">
        <h3 className="fh-h3">7 ngày gần nhất (phút)</h3>
        <WeekBars days={days} values={series} goal={goals.calmMin} unit="phút" today={today} />
      </div>
      {relax && (
        <div className="fh-card">
          <h3 className="fh-h3">Căng thẳng trước → sau</h3>
          {drops.size ? (
            <ul className="fh-drops">
              {[...drops].map(([id, d]) => (
                <li key={id}>
                  <span>{RELAX_NAMES[id] ?? id}</span>
                  <b>
                    {d.before} → {d.after}
                  </b>
                  <span className="fh-muted fh-small">{d.n} lần</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="fh-muted fh-small">
              Chọn mức căng thẳng trước và sau bài — đủ 3 lần, trung bình của từng bài hiện ở đây.
            </p>
          )}
        </div>
      )}
    </aside>
  )
}

function Controls({
  status,
  onToggle,
  onReset,
}: {
  status: string
  onToggle: () => void
  onReset: () => void
}) {
  return (
    <div className="fh-trainer-ctl">
      <Tooltip title="Làm lại">
        <button type="button" className="fh-round" aria-label="Làm lại" onClick={onReset}>
          <ReloadOutlined />
        </button>
      </Tooltip>
      <button type="button" className="fh-go" onClick={onToggle}>
        {status === 'running' ? <PauseOutlined /> : <CaretRightOutlined />}
        <span>{status === 'running' ? 'Tạm dừng' : status === 'paused' ? 'Tiếp tục' : 'Bắt đầu'}</span>
      </button>
      <span className="fh-round-gap" aria-hidden />
    </div>
  )
}

function BreathTrainer() {
  const { settings } = useSettings()
  const { addSession } = useUser()
  // `#/tho?bai=box` (tìm kiếm PRD-007) → mở thẳng bài thở
  const bai = useHashParam('bai')
  const [cur, setCur] = useState<Exercise>(() => (bai && findBreath(bai)) || BREATHS[0])
  const run = useRhythm(cur, {
    onPhase: (st) => {
      if (settings.sound) tick(PHASE_FULL[st.phase.kind] ? 560 : 420)
      if (settings.vibrate && st.phase.kind === 'inhale') buzz(40)
    },
    onDone: (ms) => {
      if (settings.sound) chime()
      addSession({
        kind: 'breath',
        exercise: cur.id,
        startedAt: run.startedAt ?? Date.now() - ms,
        durationSec: Math.round(ms / 1000),
        reps: cur.reps,
        done: true,
      })
    },
  })
  const stop = useCallback(() => {
    if ((run.status === 'running' || run.status === 'paused') && run.startedAt)
      addSession({
        kind: 'breath',
        exercise: cur.id,
        startedAt: run.startedAt,
        durationSec: Math.round(run.elapsedMs / 1000),
        reps: run.st.repsDone,
        done: false,
      })
    run.reset()
  }, [run, cur, addSession])
  useSaveOnLeave(stop)

  const st = run.st
  const idle = run.status === 'idle'
  const done = run.status === 'done'
  // tìm kiếm khi đang ở trang → đổi bài (chỉ khi chưa tập dở)
  useEffect(() => {
    const b = bai ? findBreath(bai) : undefined
    if (b && run.status === 'idle') setCur(b)
    // chỉ khi tham số đổi
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bai])
  return (
    <section className="fh-trainer" aria-label="Bài thở">
      <div className="fh-chips" role="group" aria-label="Chọn bài thở">
        {BREATHS.map((b) => (
          <button
            key={b.id}
            type="button"
            aria-pressed={b === cur}
            onClick={() => {
              stop()
              setCur(b)
            }}
          >
            {b.name}
          </button>
        ))}
      </div>
      <RhythmStage
        progress={done ? 1 : st.progress}
        full={idle || done ? 0 : PHASE_FULL[st.phase.kind]}
        transitionSec={st.phase.sec}
        title={idle ? 'Sẵn sàng' : done ? 'Nhẹ nhõm hơn chưa?' : phaseText(st.phase)}
        sub={
          idle
            ? `${cur.reps} vòng · ${minutesText(totalSec(cur))}`
            : done
              ? 'Xong bài thở'
              : `${st.phaseLeft}s · vòng ${st.rep + 1}/${cur.reps}${run.status === 'paused' ? ' · tạm dừng' : ''}`
        }
      />
      <p className="fh-trainer-desc">{cur.desc}</p>
      <Controls
        status={run.status}
        onToggle={() => (run.status === 'running' ? run.pause() : run.start())}
        onReset={stop}
      />
      <div className="fh-trainer-meta">
        <AmbientInline />
      </div>
    </section>
  )
}

function MeditateTrainer() {
  const { settings } = useSettings()
  const { addSession } = useUser()
  const [minutes, setMinutes] = useState<number>(10)
  const [every, setEvery] = useState<number>(0)
  // mỗi khoảng chuông = một "lần lặp" của máy nhịp → chuông giữa chừng rơi đúng lúc đổi vòng
  const program = useMemo<RhythmProgram>(
    () =>
      every
        ? { phases: [{ kind: 'hold', sec: every * 60, label: 'Thiền' }], reps: minutes / every }
        : { phases: [{ kind: 'hold', sec: minutes * 60, label: 'Thiền' }], reps: 1 },
    [minutes, every],
  )
  const run = useRhythm(program, {
    onPhase: (st) => {
      // bắt đầu: 1 tiếng; sang khoảng mới: 1 tiếng (chỉ khi bật chuông giữa chừng)
      if (settings.sound && (st.rep === 0 || every)) bell(1)
    },
    onDone: (ms) => {
      if (settings.sound) bell(3)
      if (settings.vibrate) buzz(200)
      addSession({
        kind: 'meditate',
        exercise: 'timer',
        startedAt: run.startedAt ?? Date.now() - ms,
        durationSec: Math.round(ms / 1000),
        done: true,
      })
    },
  })
  const stop = useCallback(() => {
    if ((run.status === 'running' || run.status === 'paused') && run.startedAt)
      addSession({
        kind: 'meditate',
        exercise: 'timer',
        startedAt: run.startedAt,
        durationSec: Math.round(run.elapsedMs / 1000),
        done: false,
      })
    run.reset()
  }, [run, addSession])
  useSaveOnLeave(stop)

  const left = Math.max(0, Math.ceil(minutes * 60 - run.elapsedMs / 1000))
  const idle = run.status === 'idle'
  const done = run.status === 'done'
  return (
    <section className="fh-trainer" aria-label="Thiền hẹn giờ">
      <div className="fh-chips" role="group" aria-label="Thời gian thiền">
        {MEDITATE_MINUTES.map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={m === minutes}
            disabled={!idle && !done}
            onClick={() => setMinutes(m)}
          >
            {m} phút
          </button>
        ))}
      </div>
      <RhythmStage
        progress={done ? 1 : run.st.progress}
        full={run.status === 'running' ? 1 : 0}
        transitionSec={4}
        title={done ? 'Xong' : mmss(left)}
        sub={
          idle
            ? 'Ngồi thẳng, thở tự nhiên'
            : done
              ? `${minutes} phút thiền`
              : run.status === 'paused'
                ? 'Tạm dừng'
                : 'Thả lỏng, quay về hơi thở'
        }
      />
      <div className="fh-trainer-opts">
        <span>Chuông giữa chừng</span>
        <Segmented<number>
          size="small"
          value={every}
          disabled={!idle && !done}
          onChange={setEvery}
          options={MEDITATE_INTERVALS.map((v) => ({ value: v, label: v ? `mỗi ${v}′` : 'Không' }))}
        />
      </div>
      <p className="fh-trainer-desc">
        Tâm trí đi lang thang là bình thường — nhận ra rồi nhẹ nhàng đưa chú ý về hơi thở. Chuông kêu 1 tiếng
        lúc bắt đầu, 3 tiếng lúc kết thúc.
      </p>
      <Controls
        status={run.status}
        onToggle={() => (run.status === 'running' ? run.pause() : run.start())}
        onReset={stop}
      />
      <div className="fh-trainer-meta">
        <AmbientInline />
      </div>
    </section>
  )
}

/** Chế độ theo tham số tìm kiếm: bài thở → Thở có nhịp, bài thả lỏng → Thả lỏng, `che-do=thien` → Thiền hẹn giờ */
function modeOf(bai: string | null, cheDo: string | null): Mode | null {
  if (cheDo === 'thien') return 'meditate'
  if (bai && findBreath(bai)) return 'breath'
  if (bai && bai in RELAX_NAMES) return 'relax'
  return null
}

export default function BreathPage() {
  const bai = useHashParam('bai')
  const cheDo = useHashParam('che-do')
  const [mode, setMode] = useState<Mode>(() => modeOf(bai, cheDo) ?? 'breath')
  useEffect(() => {
    const m = modeOf(bai, cheDo)
    if (m) setMode(m)
  }, [bai, cheDo])
  return (
    <div className="fh-page">
      <PageHeader
        title="Meditation"
        lead="Vài phút thở chậm giúp cơ thể bình tĩnh lại. Thêm nhạc thư giãn nếu muốn."
        extra={
          <Segmented<Mode>
            value={mode}
            onChange={setMode}
            options={[
              { value: 'breath', label: 'Thở có nhịp' },
              { value: 'meditate', label: 'Thiền hẹn giờ' },
              { value: 'relax', label: 'Thả lỏng' },
            ]}
          />
        }
      />
      <div className="fh-train-grid">
        {mode === 'breath' ? (
          <BreathTrainer />
        ) : mode === 'meditate' ? (
          <MeditateTrainer />
        ) : (
          <Suspense fallback={<section className="fh-trainer" aria-busy />}>
            <RelaxTrainer />
          </Suspense>
        )}
        <CalmStats relax={mode === 'relax'} />
      </div>
      <MedicalNote
        text={
          mode === 'relax'
            ? `Siết vừa sức, không nín thở; vùng đang đau / chấn thương thì bỏ qua. ${STRESS_SAFETY}`
            : 'Thấy chóng mặt, khó thở thì dừng lại, thở tự nhiên.'
        }
      />
    </div>
  )
}
