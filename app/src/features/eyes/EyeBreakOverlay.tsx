/**
 * Màn nghỉ mắt 20-20-20 (PRD-004 mục 3.1–3.2): phủ toàn màn hình, nền tối dịu (cùng khung màn Bình tĩnh), bắt đầu
 * NGAY khi mở. Bài nhanh: nhìn xa 20 giây → chớp chậm 10 giây; bài 2 phút thêm nhắm mắt + đảo mắt. Mỗi bước có hình
 * mắt (components/EyeIcon.tsx) + lời nhắc + số giây; chuông nhẹ khi bắt đầu / đổi bước / xong. Xong → "Mắt đã được
 * nghỉ" rồi tự đóng. Esc / nút X thoát bất cứ lúc nào.
 * Làm ≥ 15 giây → cộng một lần vào `fh.eyes.log` (chỉ trên máy, không ghi phiên Firestore — PRD-004 mục 5).
 * Mở bằng app/eyesStore.ts openEyes(). Giữ màn hình sáng nhờ máy nhịp. Tài liệu: docs/features/nghi-mat.md.
 */
import { CloseOutlined } from '@ant-design/icons'
import { useCallback, useEffect, useRef } from 'react'
import { chime, tick } from '@/app/chime'
import { closeEyes, logEyeBreak } from '@/app/eyesStore'
import { useSettings } from '@/app/settingsStore'
import { useRhythm } from '@/app/useRhythm'
import { useUser } from '@/app/userContext'
import EyeIcon from '@/components/EyeIcon'
import { BLINKS, countsAsBreak, EYE_PROGRAMS, EYE_SAFETY, type EyeKind } from '@/lib/eyes'
import { phaseText, totalSec } from '@/lib/rhythm'

/** Xong bài → giữ màn "Mắt đã được nghỉ" chừng này rồi tự đóng */
const AUTO_CLOSE_MS = 2500

export default function EyeBreakOverlay({ kind }: { kind: EyeKind }) {
  const program = EYE_PROGRAMS[kind]
  const { settings } = useSettings()
  const { today } = useUser()
  const counted = useRef(false)
  const closeBtn = useRef<HTMLButtonElement>(null)

  const run = useRhythm(program, {
    onPhase: () => {
      if (settings.sound) tick(520)
    },
    onDone: () => {
      if (settings.sound) chime()
    },
  })
  const runRef = useRef(run)
  runRef.current = run

  // mở là chạy ngay
  useEffect(() => {
    if (settings.sound) tick(520)
    runRef.current.start()
    closeBtn.current?.focus()
    // chỉ lúc mở
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // đủ 15 giây → tính một lần nghỉ mắt (mỗi lần mở màn chỉ tính một lần)
  useEffect(() => {
    if (counted.current || run.status === 'idle') return
    if (run.status !== 'done' && !countsAsBreak(run.elapsedMs)) return
    counted.current = true
    logEyeBreak(today)
  }, [run.elapsedMs, run.status, today])

  const close = useCallback(() => {
    runRef.current.reset()
    closeEyes()
  }, [])

  // xong → tự đóng
  useEffect(() => {
    if (run.status !== 'done') return
    const t = setTimeout(close, AUTO_CLOSE_MS)
    return () => clearTimeout(t)
  }, [run.status, close])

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

  const st = run.st
  const done = run.status === 'done'
  const i = st.phaseIndex
  const look = done ? 'far' : program.looks[i]
  const title = kind === 'quick' ? 'Nghỉ mắt 30 giây' : 'Nghỉ mắt 2 phút'
  return (
    <div className="fh-calm fh-eyes" role="dialog" aria-modal="true" aria-label={title}>
      <button ref={closeBtn} type="button" className="fh-calm-x" aria-label="Thoát" onClick={close}>
        <CloseOutlined />
      </button>
      <div className="fh-calm-in">
        <span className="fh-eyes-tag">{title} · 20-20-20</span>
        <EyeIcon look={look} size={168} blinkSec={program.phases[i].sec / BLINKS} />
        <div className="fh-eyes-read" aria-live="polite">
          <b>{done ? 'Mắt đã được nghỉ' : phaseText(st.phase)}</b>
          {!done && <span className="fh-eyes-sec">{st.phaseLeft}</span>}
        </div>
        <p className="fh-calm-line">{done ? 'Quay lại việc đang làm nhé.' : program.cues[i]}</p>
        <div className="fh-eyes-bar" aria-hidden>
          <span style={{ width: `${(done ? 1 : st.progress) * 100}%` }} />
        </div>
        <p className="fh-calm-hint">
          {done ? '' : `${Math.round(totalSec(program))} giây · Esc hoặc nút ✕ để thoát`}
        </p>
        <p className="fh-calm-safety">{EYE_SAFETY}</p>
      </div>
    </div>
  )
}
