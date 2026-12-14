/**
 * Máy nhịp dùng chung (PRD-000 mục 5) — hàm thuần, có test. Một bài = danh sách pha (siết / thả / hít / giữ / thở ra…)
 * lặp `reps` lần. Kegel, bài thở và các bài v0.2 (giãn cơ, nghỉ mắt…) chỉ là dữ liệu cấu hình (lib/exercises.ts) —
 * thêm bài mới không phải viết đồng hồ mới.
 *
 * Vì sao tính theo thời gian đã trôi (elapsedMs) thay vì đếm từng nhịp setInterval: tab chạy nền / điện thoại khóa màn
 * hình làm setInterval chậm hoặc dồn, cộng dồn sẽ trôi. Từ mốc bắt đầu tính ra trạng thái thì luôn đúng.
 * Hook chạy đồng hồ: app/useRhythm.ts. Tài liệu: docs/features/may-nhip.md.
 */

/** Kiểu pha — quyết định chữ, màu và quả cầu phồng (siết / hít / giữ đầy) hay xẹp (thả / thở ra / giữ rỗng) */
export type PhaseKind = 'squeeze' | 'release' | 'inhale' | 'hold' | 'exhale' | 'holdEmpty'

export interface RhythmPhase {
  kind: PhaseKind
  /** Giây, > 0 */
  sec: number
  /** Chữ hiện thay cho chữ mặc định của kiểu pha */
  label?: string
}

export interface RhythmProgram {
  phases: RhythmPhase[]
  reps: number
}

export const PHASE_LABEL: Record<PhaseKind, string> = {
  squeeze: 'Siết',
  release: 'Thả lỏng',
  inhale: 'Hít vào',
  hold: 'Giữ',
  exhale: 'Thở ra',
  holdEmpty: 'Giữ',
}

/** Quả cầu: 1 = phồng hết cỡ, 0 = xẹp */
export const PHASE_FULL: Record<PhaseKind, 0 | 1> = {
  squeeze: 1,
  release: 0,
  inhale: 1,
  hold: 1,
  exhale: 0,
  holdEmpty: 0,
}

/** Giây của một lần lặp */
export const cycleSec = (p: RhythmProgram) => p.phases.reduce((s, x) => s + x.sec, 0)

/** Tổng giây cả bài */
export const totalSec = (p: RhythmProgram) => cycleSec(p) * p.reps

export interface RhythmState {
  /** Đã xong cả bài */
  done: boolean
  /** Lần lặp hiện tại, đếm từ 0 (xong → = reps) */
  rep: number
  /** Chỉ số pha trong lần lặp */
  phaseIndex: number
  phase: RhythmPhase
  /** Giây còn lại của pha, làm tròn lên (hiện "3, 2, 1") */
  phaseLeft: number
  /** 0..1 trong pha hiện tại */
  phaseProgress: number
  /** 0..1 cả bài */
  progress: number
  /** Số lần lặp đã làm trọn */
  repsDone: number
}

/** Trạng thái sau `elapsedMs` mili giây kể từ lúc bắt đầu (đã trừ thời gian tạm dừng). */
export function stateAt(p: RhythmProgram, elapsedMs: number): RhythmState {
  const cyc = cycleSec(p) * 1000
  const total = cyc * p.reps
  const last = p.phases[p.phases.length - 1]
  if (cyc <= 0 || p.reps <= 0 || elapsedMs >= total)
    return {
      done: true,
      rep: p.reps,
      phaseIndex: p.phases.length - 1,
      phase: last,
      phaseLeft: 0,
      phaseProgress: 1,
      progress: 1,
      repsDone: p.reps,
    }
  const t = Math.max(0, elapsedMs)
  const rep = Math.floor(t / cyc)
  let inCycle = t - rep * cyc
  let i = 0
  while (inCycle >= p.phases[i].sec * 1000) {
    inCycle -= p.phases[i].sec * 1000
    i++
  }
  const ph = p.phases[i]
  return {
    done: false,
    rep,
    phaseIndex: i,
    phase: ph,
    phaseLeft: Math.ceil((ph.sec * 1000 - inCycle) / 1000),
    phaseProgress: inCycle / (ph.sec * 1000),
    progress: t / total,
    repsDone: rep,
  }
}

/** Đổi pha giữa hai trạng thái (để phát âm báo / rung đúng một lần mỗi pha). */
export const phaseChanged = (a: RhythmState, b: RhythmState) =>
  a.rep !== b.rep || a.phaseIndex !== b.phaseIndex || a.done !== b.done

/** Chữ của pha */
export const phaseText = (ph: RhythmPhase) => ph.label ?? PHASE_LABEL[ph.kind]
