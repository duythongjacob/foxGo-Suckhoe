/**
 * Màn tập một buổi Vận động (PRD-001 mục 3.5): hình động lớn của động tác hiện tại, Chuẩn bị / Tập / Nghỉ, đếm
 * ngược (bước có giờ) hoặc "Làm N lần → Xong" (bước tính lần), thanh tiến độ cả buổi, giờ nghỉ báo "Tiếp theo" kèm
 * hình nhỏ, Quay lại / Tạm dừng / Bỏ qua / Kết thúc, âm 3-2-1 + rung, giữ màn hình sáng.
 *
 * Đếm giờ như app/useRhythm.ts (performance.now(), trừ lúc tạm dừng) — không cộng dồn setInterval để tab chạy nền
 * không làm trôi giờ. Không dùng useRhythm vì bước tính lần phải chờ người bấm (xem lib/routines.ts).
 * Ghi phiên `kind: 'move'`: xong hết → done; dừng / rời trang giữa chừng → "chưa xong" (UserProvider bỏ phiên < 30
 * giây). Tài liệu: docs/features/van-dong.md.
 */
import {
  CaretRightOutlined,
  CheckOutlined,
  CloseOutlined,
  PauseOutlined,
  StepBackwardOutlined,
  StepForwardOutlined,
} from '@ant-design/icons'
import { Progress, Tooltip } from 'antd'
import { useCallback, useEffect, useRef, useState } from 'react'
import { buzz, chime, tick } from '@/app/chime'
import { useSettings } from '@/app/settingsStore'
import { useSaveOnLeave } from '@/app/useRhythm'
import { useUser } from '@/app/userContext'
import MoveFigure from '@/components/MoveFigure'
import { findMove, MOVES } from '@/lib/moves'
import { nextWork, stepsSec, workDone, type Step } from '@/lib/routines'
import { minutesText } from '@/lib/sessions'

type Status = 'running' | 'paused' | 'done'

interface WakeLockSentinelLike {
  release(): Promise<void>
}

const STEP_LABEL: Record<Step['kind'], string> = { ready: 'Chuẩn bị', work: 'Tập', rest: 'Nghỉ' }

export default function WorkoutPlayer({
  title,
  exercise,
  steps,
  onClose,
}: {
  title: string
  /** Mã ghi vào phiên: mã buổi hoặc 'one:<mã động tác>' */
  exercise: string
  steps: Step[]
  onClose: () => void
}) {
  const { settings } = useSettings()
  const { addSession } = useUser()
  const [i, setI] = useState(0)
  const [status, setStatus] = useState<Status>('running')
  const [stepMs, setStepMs] = useState(0)
  const stepBase = useRef(0) // ms của bước hiện tại trước lần chạy tiếp
  const totalBase = useRef(0) // ms cả buổi (đã chốt)
  const t0 = useRef(performance.now())
  const startedAt = useRef(Date.now())
  const saved = useRef(false)
  const lastLeft = useRef<number | null>(null)
  const lock = useRef<WakeLockSentinelLike | null>(null)
  const cfg = useRef(settings)
  cfg.current = settings

  const step = steps[Math.min(i, steps.length - 1)]
  const move = findMove(step.moveId) ?? MOVES[0]

  const elapsedTotal = useCallback(
    () => totalBase.current + (status === 'running' ? performance.now() - t0.current : 0),
    [status],
  )

  // ---- giữ màn hình sáng khi đang tập ----
  const releaseLock = useCallback(() => {
    void lock.current?.release().catch(() => {})
    lock.current = null
  }, [])
  useEffect(() => {
    if (status !== 'running') return releaseLock()
    const wl = (navigator as unknown as { wakeLock?: { request(t: 'screen'): Promise<WakeLockSentinelLike> } })
      .wakeLock
    const get = () =>
      void wl
        ?.request('screen')
        .then((l) => (lock.current = l))
        .catch(() => {})
    get()
    const on = () => document.visibilityState === 'visible' && !lock.current && get()
    document.addEventListener('visibilitychange', on)
    return () => {
      document.removeEventListener('visibilitychange', on)
      releaseLock()
    }
  }, [status, releaseLock])

  const save = useCallback(
    (done: boolean, ms: number, at: number) => {
      if (saved.current) return
      // Chỉ chốt "đã lưu" khi phiên thật sự được ghi: phiên < 30 giây bị bỏ (null). Vì sao quan trọng: React
      // StrictMode (dev) gỡ – gắn lại component một lần → useSaveOnLeave gọi save lúc 0 giây; chốt luôn thì lúc xong
      // buổi không ghi được nữa.
      const s = addSession({
        kind: 'move',
        exercise,
        startedAt: startedAt.current,
        durationSec: Math.round(ms / 1000),
        reps: workDone(steps, at),
        done,
      })
      if (s) saved.current = true
    },
    [addSession, exercise, steps],
  )

  /** Âm báo khi vào một bước */
  const cue = useCallback((s: Step) => {
    const c = cfg.current
    if (s.kind === 'work') {
      if (c.sound) tick(880)
      if (c.vibrate) buzz(120)
    } else if (c.sound) tick(440)
  }, [])

  /** Sang bước n (cuối danh sách → xong buổi) */
  const go = useCallback(
    (n: number) => {
      const now = performance.now()
      if (status === 'running') totalBase.current += now - t0.current
      t0.current = now
      stepBase.current = 0
      lastLeft.current = null
      setStepMs(0)
      if (n >= steps.length) {
        setI(steps.length)
        setStatus('done')
        if (cfg.current.sound) chime()
        save(true, totalBase.current, steps.length)
        return
      }
      const k = Math.max(0, n)
      setI(k)
      cue(steps[k])
    },
    [status, steps, save, cue],
  )

  // ---- đồng hồ ----
  useEffect(() => {
    if (status !== 'running') return
    const id = setInterval(() => {
      const ms = stepBase.current + performance.now() - t0.current
      setStepMs(ms)
      const s = steps[i]
      if (!s?.sec) return
      const left = Math.ceil(s.sec - ms / 1000)
      if (left !== lastLeft.current) {
        lastLeft.current = left
        // 3-2-1 trước khi vào bước Tập (cuối Chuẩn bị / Nghỉ) và trước khi hết bước Tập
        if (left > 0 && left <= 3 && cfg.current.sound) tick(s.kind === 'work' ? 520 : 660)
      }
      if (ms >= s.sec * 1000) go(i + 1)
    }, 200)
    return () => clearInterval(id)
  }, [status, i, steps, go])

  const toggle = useCallback(() => {
    const now = performance.now()
    if (status === 'running') {
      stepBase.current += now - t0.current
      totalBase.current += now - t0.current
      setStatus('paused')
    } else if (status === 'paused') {
      t0.current = now
      setStatus('running')
    }
  }, [status])

  const stop = useCallback(() => {
    if (status !== 'done') save(false, elapsedTotal(), i)
    onClose()
  }, [status, save, elapsedTotal, i, onClose])

  useSaveOnLeave(() => {
    if (status !== 'done') save(false, elapsedTotal(), i)
  })

  // phím tắt: Space tạm dừng / tiếp, → bỏ qua, ← quay lại, Enter = Xong (bước tính lần)
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || status === 'done') return
      const t = e.target instanceof HTMLElement ? e.target : null
      if (t?.closest('input, textarea, [contenteditable="true"]')) return
      if (e.key === ' ' && !t?.closest('button')) {
        e.preventDefault()
        toggle()
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        go(i + 1)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        go(i - 1)
      }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [status, toggle, go, i])

  const total = stepsSec(steps)
  const doneSec = stepsSec(steps.slice(0, i)) + Math.min(step.sec ?? 0, stepMs / 1000)
  const progress = status === 'done' ? 100 : total ? Math.round((doneSec / total) * 100) : 0
  const works = steps.filter((s) => s.kind === 'work').length
  const upcoming = step.kind === 'work' ? undefined : (step.kind === 'ready' ? step : nextWork(steps, i))
  const upMove = upcoming ? findMove(upcoming.moveId) : undefined

  if (status === 'done')
    return (
      <section className="fh-trainer fh-player is-done" aria-label={`Buổi tập ${title}`}>
        <CheckOutlined className="fh-player-ok" aria-hidden />
        <h2 className="fh-player-title">Xong {title}!</h2>
        <p className="fh-trainer-desc">
          {works} động tác · {minutesText(totalBase.current / 1000)}. Uống nước, giãn cơ nhẹ nhé.
        </p>
        <button type="button" className="fh-go" onClick={onClose}>
          <CheckOutlined />
          <span>Xong</span>
        </button>
      </section>
    )

  const left = step.sec ? Math.max(0, Math.ceil(step.sec - stepMs / 1000)) : null
  return (
    <section className={`fh-trainer fh-player is-${step.kind}`} aria-label={`Buổi tập ${title}`}>
      <div className="fh-player-top">
        <span className="fh-muted">{title}</span>
        <span className="fh-muted">
          {Math.min(workDone(steps, i) + (step.kind === 'work' ? 1 : 0), works)}/{works}
        </span>
      </div>
      <Progress percent={progress} showInfo={false} size="small" className="fh-player-bar" />
      <div className="fh-player-body">
        <div className="fh-player-fig">
          <MoveFigure move={step.kind === 'work' ? move : (upMove ?? move)} still={status === 'paused' || step.kind !== 'work'} />
        </div>
        <div className="fh-player-read" aria-live="polite">
          <span className={`fh-player-kind is-${step.kind}`}>
            {STEP_LABEL[step.kind]}
            {status === 'paused' && ' · tạm dừng'}
          </span>
          <h2 className="fh-player-title">{step.kind === 'work' ? move.name : `Tiếp theo: ${upMove?.name ?? ''}`}</h2>
          {step.kind === 'work' && step.note && <p className="fh-muted fh-small">{step.note}</p>}
          {left !== null ? (
            <b className="fh-player-time">{left}</b>
          ) : (
            <b className="fh-player-time is-reps">Làm {step.reps} lần</b>
          )}
          {step.kind === 'work' ? (
            <ul className="fh-player-tips">
              {move.how.slice(1).map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          ) : (
            upMove && <p className="fh-muted fh-small">{upMove.how[0]}</p>
          )}
        </div>
      </div>
      <div className="fh-trainer-ctl">
        <Tooltip title="Kết thúc buổi">
          <button type="button" className="fh-round" aria-label="Kết thúc buổi" onClick={stop}>
            <CloseOutlined />
          </button>
        </Tooltip>
        <Tooltip title="Quay lại (←)">
          <button type="button" className="fh-round" aria-label="Quay lại" onClick={() => go(i - 1)} disabled={i === 0}>
            <StepBackwardOutlined />
          </button>
        </Tooltip>
        {left === null && status === 'running' ? (
          <button type="button" className="fh-go" onClick={() => go(i + 1)}>
            <CheckOutlined />
            <span>Xong</span>
          </button>
        ) : (
          <button type="button" className="fh-go" onClick={toggle}>
            {status === 'running' ? <PauseOutlined /> : <CaretRightOutlined />}
            <span>{status === 'running' ? 'Tạm dừng' : 'Tiếp tục'}</span>
          </button>
        )}
        <Tooltip title="Bỏ qua (→)">
          <button type="button" className="fh-round" aria-label="Bỏ qua" onClick={() => go(i + 1)}>
            <StepForwardOutlined />
          </button>
        </Tooltip>
      </div>
      <p className="fh-trainer-meta">
        Đau lưng, đau ngực, chóng mặt → dừng lại.
        <span className="fh-player-keys">
          {' '}
          <kbd>Space</kbd> tạm dừng · <kbd>←</kbd> <kbd>→</kbd> chuyển bước
        </span>
      </p>
    </section>
  )
}
