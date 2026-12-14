/**
 * Màn "Bình tĩnh" (PRD-002 mục 3.1): phủ toàn màn hình, nền tối, thở hộp 4-4-4-4 × 8 vòng (~2 phút) bắt đầu NGAY
 * khi mở — không phải chọn gì. Mỗi vòng một câu trấn an (lib/relax.ts CALM_LINES). Hết giờ → "Thấy đỡ hơn chưa?" +
 * "Thêm 2 phút" + lưu ý an toàn. Esc / nút X để thoát; phiên ≥ 30 giây được lưu (`kind: 'meditate'`, `calm`).
 * Mở từ: nút trên thanh trên, thẻ ở Hôm nay, phím `B` (app/calmStore.ts). Giữ màn hình sáng nhờ máy nhịp.
 * Tài liệu: docs/features/giam-stress.md.
 */
import { CloseOutlined, ReloadOutlined } from '@ant-design/icons'
import { useCallback, useEffect, useRef, useState } from 'react'
import { buzz, chime, tick } from '@/app/chime'
import { closeCalm } from '@/app/calmStore'
import { useSettings } from '@/app/settingsStore'
import { useRhythm } from '@/app/useRhythm'
import { useUser } from '@/app/userContext'
import RhythmStage from '@/components/RhythmStage'
import { CALM_LINES, CALM_PROGRAM, STRESS_SAFETY } from '@/lib/relax'
import { PHASE_FULL, phaseText } from '@/lib/rhythm'

export default function CalmOverlay() {
  const { settings } = useSettings()
  const { addSession } = useUser()
  /** Số giây của các lượt trước (bấm "Thêm 2 phút" → cộng dồn vào một phiên) */
  const carried = useRef(0)
  const firstStart = useRef<number | null>(null)
  const saved = useRef(false)
  const [round, setRound] = useState(0)
  const closeBtn = useRef<HTMLButtonElement>(null)

  const run = useRhythm(CALM_PROGRAM, {
    onPhase: (st) => {
      if (settings.sound) tick(PHASE_FULL[st.phase.kind] ? 560 : 420)
      if (settings.vibrate && st.phase.kind === 'inhale') buzz(40)
    },
    onDone: (ms) => {
      if (settings.sound) chime()
      carried.current += ms
    },
  })
  const runRef = useRef(run)
  runRef.current = run

  // mở là chạy ngay; "Thêm 2 phút" → chạy lại
  useEffect(() => {
    runRef.current.start()
  }, [round])
  useEffect(() => {
    if (run.startedAt && firstStart.current === null) firstStart.current = run.startedAt
  }, [run.startedAt])
  useEffect(() => closeBtn.current?.focus(), [])

  /** Lưu phiên một lần (đóng màn, hoặc màn bị gỡ) */
  const save = useCallback(() => {
    const r = runRef.current
    const ms = carried.current + (r.status === 'done' ? 0 : r.elapsedMs)
    if (!saved.current && firstStart.current) {
      const s = addSession({
        kind: 'meditate',
        exercise: 'calm',
        startedAt: firstStart.current,
        durationSec: Math.round(ms / 1000),
        reps: CALM_PROGRAM.reps,
        done: carried.current > 0,
      })
      if (s) saved.current = true
    }
  }, [addSession])
  const close = useCallback(() => {
    save()
    runRef.current.reset()
    closeCalm()
  }, [save])

  // Esc đóng
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        close()
      }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [close])
  // bị gỡ mà không qua nút đóng → vẫn lưu. Chỉ lưu, KHÔNG closeCalm: StrictMode (dev) gỡ thử một lần lúc mở —
  // lúc đó chưa có firstStart nên save() không ghi gì.
  const saveRef = useRef(save)
  saveRef.current = save
  useEffect(() => () => saveRef.current(), [])

  const st = run.st
  const done = run.status === 'done'
  const line = CALM_LINES[(st.rep + round * CALM_PROGRAM.reps) % CALM_LINES.length]
  return (
    <div className="fh-calm" role="dialog" aria-modal="true" aria-label="Bình tĩnh — thở 2 phút">
      <button ref={closeBtn} type="button" className="fh-calm-x" aria-label="Thoát" onClick={close}>
        <CloseOutlined />
      </button>
      <div className="fh-calm-in">
        <RhythmStage
          progress={done ? 1 : st.progress}
          full={done ? 0 : PHASE_FULL[st.phase.kind]}
          transitionSec={st.phase.sec}
          title={done ? 'Thấy đỡ hơn chưa?' : phaseText(st.phase)}
          sub={done ? 'Xong 2 phút' : `${st.phaseLeft}s · vòng ${st.rep + 1}/${CALM_PROGRAM.reps}`}
        />
        <p className="fh-calm-line" aria-live="polite">
          {done ? 'Bạn có thể thở thêm, hoặc quay lại việc đang làm.' : line}
        </p>
        {done ? (
          <div className="fh-calm-ctl">
            <button type="button" className="fh-go" onClick={() => setRound((r) => r + 1)}>
              <ReloadOutlined />
              <span>Thêm 2 phút</span>
            </button>
            <button type="button" className="fh-calm-ok" onClick={close}>
              Xong
            </button>
          </div>
        ) : (
          <p className="fh-calm-hint">Esc hoặc nút ✕ để thoát</p>
        )}
        {done && <p className="fh-calm-safety">{STRESS_SAFETY}</p>}
      </div>
    </div>
  )
}
