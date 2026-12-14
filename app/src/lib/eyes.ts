/**
 * Nghỉ mắt 20-20-20 (PRD-004) — dữ liệu bài + quy tắc nhắc giữa phiên + đếm số lần (hàm thuần, có test):
 *  - Bài nhanh ~30 giây: nhìn xa 20 giây → chớp chậm 10 giây.
 *  - Bài 2 phút (gợi ý khi nghỉ dài): nhìn xa → chớp → nhắm thả lỏng → đảo mắt 4 vòng → nhìn xa.
 *  - Nhắc giữa pha tập trung ≥ 30 phút ở mốc 20 / 40 / 60… phút (không nhắc đúng lúc hết phiên).
 *  - Số lần nghỉ mắt theo ngày — chỉ trên máy (`fh.eyes.log`), không ghi phiên Firestore.
 * Quy tắc 20-20-20 và lời khuyên chớp mắt: American Academy of Ophthalmology (chữ tự viết, không chép).
 * Không chữa cận / loạn thị. Kho: app/eyesStore.ts. Tài liệu: docs/features/nghi-mat.md.
 */
import { isRunning, leftMs, type FocusState } from './focus'
import type { RhythmPhase, RhythmProgram } from './rhythm'
import type { IsoDate } from './types'

/** Tư thế mắt trên hình (components/EyeIcon.tsx) */
export type EyeLook = 'far' | 'blink' | 'closed' | 'up' | 'down' | 'left' | 'right'

/** Chương trình máy nhịp kèm tư thế mắt + lời nhắc cho TỪNG pha (reps luôn 1 → chỉ số pha = vị trí trong mảng) */
export interface EyeProgram extends RhythmProgram {
  looks: EyeLook[]
  cues: string[]
}

export type EyeKind = 'quick' | 'long'

interface Step {
  look: EyeLook
  sec: number
  label: string
  cue: string
}

const FAR: Step = {
  look: 'far',
  sec: 20,
  label: 'Nhìn ra xa',
  cue: 'Nhìn một thứ cách khoảng 6 mét — cửa sổ, cuối phòng. Để mắt thả lỏng, không cần nhìn rõ.',
}
const BLINK: Step = {
  look: 'blink',
  sec: 10,
  label: 'Chớp mắt chậm',
  cue: 'Chớp chậm và khép hẳn mi, khoảng 10 lần — làm ướt lại mặt mắt.',
}
const CLOSED: Step = {
  look: 'closed',
  sec: 30,
  label: 'Nhắm mắt',
  cue: 'Nhắm mắt, thả lỏng trán và hàm. Thở chậm.',
}
const ROLL: { look: EyeLook; label: string }[] = [
  { look: 'up', label: 'Nhìn lên' },
  { look: 'down', label: 'Nhìn xuống' },
  { look: 'left', label: 'Nhìn trái' },
  { look: 'right', label: 'Nhìn phải' },
]
/** Số vòng đảo mắt và giây mỗi hướng */
const ROLL_ROUNDS = 4
const ROLL_SEC = 2

/** 'hold' cho mọi pha: máy nhịp chỉ cần thời lượng + nhãn, màn nghỉ mắt không dùng quả cầu */
const toProgram = (steps: Step[]): EyeProgram => ({
  phases: steps.map((s): RhythmPhase => ({ kind: 'hold', sec: s.sec, label: s.label })),
  reps: 1,
  looks: steps.map((s) => s.look),
  cues: steps.map((s) => s.cue),
})

function rollSteps(): Step[] {
  const out: Step[] = []
  for (let r = 0; r < ROLL_ROUNDS; r++)
    for (const d of ROLL)
      out.push({
        look: d.look,
        sec: ROLL_SEC,
        label: d.label,
        cue: `Đảo mắt chậm, đầu giữ yên — vòng ${r + 1}/${ROLL_ROUNDS}. Chóng mặt thì dừng, chỉ nhìn xa.`,
      })
  return out
}

/** ~30 giây: nhìn xa 20 giây → chớp chậm 10 giây */
export const EYE_QUICK: EyeProgram = toProgram([FAR, BLINK])

/** ~2 phút: nhìn xa → chớp → nhắm → đảo mắt 4 vòng → nhìn xa */
export const EYE_LONG: EyeProgram = toProgram([FAR, BLINK, CLOSED, ...rollSteps(), FAR])

export const EYE_PROGRAMS: Record<EyeKind, EyeProgram> = { quick: EYE_QUICK, long: EYE_LONG }

/** Số lần chớp trong pha chớp — hình mắt chớp đúng nhịp này */
export const BLINKS = 10

/** Làm được ≥ 15 giây (gần hết lượt nhìn xa đầu tiên) → tính là một lần nghỉ mắt */
export const COUNT_AFTER_MS = 15_000

export const countsAsBreak = (elapsedMs: number) => elapsedMs >= COUNT_AFTER_MS

export const EYE_SAFETY =
  'Không thay cho khám mắt. Mỏi mắt kéo dài, mờ không hết sau khi nghỉ, đau / đỏ mắt, nhìn đôi, thấy chớp sáng ' +
  'hoặc chấm đen bay → nên đi khám bác sĩ mắt. Vừa phẫu thuật mắt → hỏi bác sĩ trước khi đảo mắt.'

// ---------- nhắc giữa phiên tập trung ----------

/** Mỗi bao nhiêu phút nhắc một lần */
export const NUDGE_EVERY_MIN = 20
/** Chỉ nhắc khi pha tập trung dài ít nhất chừng này (phiên 25 phút đã có nghỉ ngắn ngay sau) */
export const NUDGE_MIN_FOCUS = 30
/** Quá mốc lâu hơn chừng này mới thấy (tab ẩn, máy ngủ) → bỏ qua lặng lẽ, không dồn lời nhắc */
export const NUDGE_STALE_MS = 60_000

/**
 * Tới mốc nhắc nghỉ mắt chưa? `lastMark` = mốc cao nhất đã xử lý của phiên này (0 = chưa có).
 * Trả về mốc mới (để lưu) và có nên nhắc không. Mốc đã quá cũ (> 1 phút) thì nhận mốc nhưng không nhắc.
 */
export function eyeNudge(p: FocusState, now: number, lastMark: number): { mark: number; fire: boolean } {
  const none = { mark: lastMark, fire: false }
  if (p.phase !== 'focus' || !isRunning(p) || p.durationMin < NUDGE_MIN_FOCUS) return none
  const every = NUDGE_EVERY_MIN * 60_000
  const elapsed = p.durationMin * 60_000 - leftMs(p, now)
  let mark = Math.floor(elapsed / every)
  // mốc trùng lúc hết phiên → không nhắc, hết phiên đã có pha nghỉ
  if (mark * NUDGE_EVERY_MIN >= p.durationMin) mark--
  if (mark < 1 || mark <= lastMark) return none
  return { mark, fire: elapsed - mark * every <= NUDGE_STALE_MS }
}

// ---------- đếm số lần ----------

/** Số lần nghỉ mắt theo ngày (chỉ trên máy): { '2026-12-14': 6 } */
export type EyesLog = Record<IsoDate, number>

/** Chuẩn hóa nhật ký đọc từ localStorage (khóa là ngày, giá trị số nguyên ≥ 0). */
export function cleanEyesLog(v: unknown): EyesLog {
  const out: EyesLog = {}
  if (!v || typeof v !== 'object') return out
  for (const [k, n] of Object.entries(v as Record<string, unknown>))
    if (/^\d{4}-\d{2}-\d{2}$/.test(k) && typeof n === 'number' && Number.isFinite(n) && n >= 0)
      out[k] = Math.round(n)
  return out
}

/** Cộng một lần vào ngày `date`, chỉ giữ 60 ngày gần nhất. */
export function addEyeBreak(log: EyesLog, date: IsoDate): EyesLog {
  const next = { ...log, [date]: (log[date] ?? 0) + 1 }
  const keep = Object.keys(next).sort().slice(-60)
  return Object.fromEntries(keep.map((k) => [k, next[k]]))
}
