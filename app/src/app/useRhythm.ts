/**
 * Chạy một bài theo máy nhịp (lib/rhythm.ts) — dùng ở Kegel và Thở & Thiền.
 *  - Đếm theo `performance.now()` (thời gian thật đã trôi, trừ lúc tạm dừng) → tab chạy nền / máy chậm không làm
 *    trôi nhịp; cập nhật màn hình ~10 lần/giây cho quả cầu và vòng tiến độ mượt.
 *  - Đổi pha → gọi `onPhase` đúng một lần (âm báo, rung). Xong bài → `onDone`.
 *  - Đang tập thì giữ màn hình sáng (Screen Wake Lock API nếu trình duyệt có) — điện thoại tắt màn hình giữa bài thì
 *    đồng hồ JS có thể bị dừng. Không có API này → bài vẫn chạy, chỉ báo nhẹ trên giao diện (`wakeLock: false`).
 * Tài liệu: docs/features/may-nhip.md.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { phaseChanged, stateAt, type RhythmProgram, type RhythmState } from '@/lib/rhythm'

export type RhythmStatus = 'idle' | 'running' | 'paused' | 'done'

interface WakeLockSentinelLike {
  release(): Promise<void>
}

export interface RhythmRun {
  status: RhythmStatus
  st: RhythmState
  /** Mili giây đã tập (trừ lúc tạm dừng) */
  elapsedMs: number
  /** Mốc bắt đầu (Date.now) của lần chạy này, null khi chưa chạy */
  startedAt: number | null
  /** Trình duyệt có giữ màn hình sáng được không (null = chưa thử) */
  wakeLock: boolean | null
  start(): void
  pause(): void
  /** Về trạng thái chưa chạy */
  reset(): void
  /** Nhảy tới mốc `ms` của bài ("Bỏ qua nhóm này" ở Thả lỏng cơ) — chỉ khi đang chạy / tạm dừng */
  seek(ms: number): void
  /** Tổng ms đã nhảy qua — trừ khỏi thời lượng khi lưu phiên */
  skippedMs: number
}

export function useRhythm(
  program: RhythmProgram,
  handlers: { onPhase?: (s: RhythmState) => void; onDone?: (elapsedMs: number) => void },
): RhythmRun {
  const [status, setStatus] = useState<RhythmStatus>('idle')
  const [elapsedMs, setElapsed] = useState(0)
  const [wakeLock, setWakeLock] = useState<boolean | null>(null)
  const base = useRef(0) // ms đã tích lũy trước lần chạy hiện tại
  const t0 = useRef(0) // performance.now() lúc chạy tiếp
  const startedAt = useRef<number | null>(null)
  const prev = useRef<RhythmState>(stateAt(program, 0))
  const lock = useRef<WakeLockSentinelLike | null>(null)
  const skipped = useRef(0)
  const h = useRef(handlers)
  h.current = handlers

  const releaseLock = useCallback(() => {
    void lock.current?.release().catch(() => {})
    lock.current = null
  }, [])

  const acquireLock = useCallback(async () => {
    const wl = (navigator as unknown as { wakeLock?: { request(t: 'screen'): Promise<WakeLockSentinelLike> } })
      .wakeLock
    if (!wl) return setWakeLock(false)
    try {
      lock.current = await wl.request('screen')
      setWakeLock(true)
    } catch {
      setWakeLock(false)
    }
  }, [])

  // đổi bài → về đầu
  useEffect(() => {
    base.current = 0
    startedAt.current = null
    prev.current = stateAt(program, 0)
    setElapsed(0)
    setStatus('idle')
    releaseLock()
  }, [program, releaseLock])

  useEffect(() => {
    if (status !== 'running') return
    const id = setInterval(() => {
      const ms = base.current + performance.now() - t0.current
      const st = stateAt(program, ms)
      if (phaseChanged(prev.current, st)) {
        prev.current = st
        if (st.done) {
          base.current = ms
          setStatus('done')
          releaseLock()
          h.current.onDone?.(ms)
        } else h.current.onPhase?.(st)
      }
      setElapsed(ms)
    }, 100)
    return () => clearInterval(id)
  }, [status, program, releaseLock])

  // tab ẩn rồi hiện lại: trình duyệt tự nhả wake lock khi ẩn → xin lại nếu còn đang tập
  useEffect(() => {
    if (status !== 'running') return
    const on = () => {
      if (document.visibilityState === 'visible' && !lock.current) void acquireLock()
    }
    document.addEventListener('visibilitychange', on)
    return () => document.removeEventListener('visibilitychange', on)
  }, [status, acquireLock])

  useEffect(() => releaseLock, [releaseLock])

  const start = useCallback(() => {
    if (status === 'running') return
    if (status === 'done' || status === 'idle') {
      base.current = 0
      skipped.current = 0
      startedAt.current = Date.now()
      prev.current = stateAt(program, 0)
      setElapsed(0)
      h.current.onPhase?.(prev.current)
    }
    t0.current = performance.now()
    setStatus('running')
    void acquireLock()
  }, [status, program, acquireLock])

  const pause = useCallback(() => {
    if (status !== 'running') return
    base.current += performance.now() - t0.current
    setElapsed(base.current)
    setStatus('paused')
    releaseLock()
  }, [status, releaseLock])

  const reset = useCallback(() => {
    base.current = 0
    startedAt.current = null
    prev.current = stateAt(program, 0)
    setElapsed(0)
    setStatus('idle')
    releaseLock()
  }, [program, releaseLock])

  const seek = useCallback(
    (ms: number) => {
      if (status !== 'running' && status !== 'paused') return
      const now = status === 'running' ? base.current + performance.now() - t0.current : base.current
      if (ms <= now) return
      skipped.current += ms - now
      base.current = ms
      t0.current = performance.now()
      setElapsed(ms)
    },
    [status],
  )

  return {
    seek,
    skippedMs: skipped.current,
    status,
    st: stateAt(program, elapsedMs),
    elapsedMs,
    startedAt: startedAt.current,
    wakeLock,
    start,
    pause,
    reset,
  }
}

/**
 * Rời trang giữa bài (bấm sang trang khác) → gọi `save` một lần khi trang gỡ ra, để phiên tập dở ≥ 30 giây không bị
 * mất. `save` đọc trạng thái mới nhất qua ref (cleanup của effect chỉ chạy một lần lúc gỡ).
 */
export function useSaveOnLeave(save: () => void): void {
  const r = useRef(save)
  r.current = save
  useEffect(() => () => r.current(), [])
}
