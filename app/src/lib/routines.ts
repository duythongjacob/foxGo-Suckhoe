/**
 * Buổi tập Vận động (PRD-001 mục 3.4) — dữ liệu 4 buổi có sẵn + dựng danh sách bước (hàm thuần, có test).
 * Một buổi = các bước nối tiếp: Chuẩn bị → (Tập → Nghỉ) × n. Bước Tập có giờ (buổi có sẵn) hoặc tính số lần (tập lẻ
 * một động tác — bấm "Xong" mới sang nghỉ), nên không dùng máy nhịp lặp đều (lib/rhythm.ts) mà một danh sách bước
 * riêng; màn tập (features/move/WorkoutPlayer.tsx) đếm giờ theo cùng cách performance.now() như useRhythm.
 * Nguồn ý tưởng "Toàn thân": 12 động tác xen kẽ chân – thân trên – bụng, Klika & Jordan, ACSM's Health & Fitness
 * Journal 2013 (chỉnh cho người mới). Tài liệu: docs/features/van-dong.md.
 */
import { findMove, type Move } from './moves'

export type Level = 'easy' | 'normal'

export const LEVELS: Record<Level, string> = { easy: 'Dễ', normal: 'Vừa' }

export interface Routine {
  id: string
  name: string
  desc: string
  moves: string[]
  /** Giây tập / nghỉ mỗi động tác theo mức */
  work: Record<Level, number>
  rest: Record<Level, number>
}

export const ROUTINES: Routine[] = [
  {
    id: 'abs7',
    name: 'Cơ bụng 7 phút',
    desc: '7 động tác bụng, không dụng cụ.',
    moves: ['crunch', 'plank', 'bicycle', 'leg-raise', 'side-plank', 'dead-bug', 'mountain-climber'],
    work: { easy: 30, normal: 40 },
    rest: { easy: 30, normal: 20 },
  },
  {
    id: 'full10',
    name: 'Toàn thân 10 phút',
    desc: '12 động tác xen kẽ chân – tay – bụng.',
    moves: [
      'jumping-jack',
      'wall-sit',
      'knee-pushup',
      'crunch',
      'calf-raise',
      'squat',
      'bird-dog',
      'plank',
      'mountain-climber',
      'lunge',
      'pushup',
      'side-plank',
    ],
    work: { easy: 30, normal: 40 },
    rest: { easy: 20, normal: 10 },
  },
  {
    id: 'morning5',
    name: 'Sáng dậy 5 phút',
    desc: 'Giãn cơ nhẹ rồi làm nóng người.',
    moves: ['neck-tilt', 'shoulder-stretch', 'cat-cow', 'forward-fold', 'hip-flexor', 'glute-bridge', 'squat', 'calf-raise'],
    work: { easy: 25, normal: 30 },
    rest: { easy: 12, normal: 8 },
  },
  {
    id: 'office5',
    name: 'Giãn cơ văn phòng 5 phút',
    desc: 'Cổ, vai, cổ tay, lưng, chân — đứng cạnh bàn làm.',
    moves: ['neck-tilt', 'shoulder-stretch', 'wrist-stretch', 'seated-twist', 'forward-fold', 'calf-stretch', 'hip-flexor'],
    work: { easy: 30, normal: 35 },
    rest: { easy: 10, normal: 8 },
  },
]

const BY_ID = new Map(ROUTINES.map((r) => [r.id, r]))
export const findRoutine = (id: string) => BY_ID.get(id)

/** Giây chuẩn bị trước động tác đầu */
export const READY_SEC = 5
/** Giây nghỉ giữa các hiệp khi tập lẻ một động tác */
export const SET_REST_SEC = 30

export interface Step {
  kind: 'ready' | 'work' | 'rest'
  moveId: string
  /** Giây; không có = bước tính số lần, bấm Xong */
  sec?: number
  /** Số lần cần làm (bước tính lần) */
  reps?: number
  /** Ghi chú hiện dưới tên (VD "Hiệp 2/3", "Đổi bên giữa chừng") */
  note?: string
}

/** Buổi có sẵn → bước: Chuẩn bị, rồi Tập (giờ cố định) + Nghỉ xen kẽ, không nghỉ sau động tác cuối */
export function routineSteps(r: Routine, level: Level): Step[] {
  const out: Step[] = [{ kind: 'ready', moveId: r.moves[0], sec: READY_SEC }]
  r.moves.forEach((id, i) => {
    const m = findMove(id)
    out.push({ kind: 'work', moveId: id, sec: r.work[level], note: m?.perSide ? 'Đổi bên giữa chừng' : undefined })
    if (i < r.moves.length - 1) out.push({ kind: 'rest', moveId: r.moves[i + 1], sec: r.rest[level] })
  })
  return out
}

/** Tập lẻ một động tác: theo liều gợi ý (số lần → bấm Xong; giữ giây → đếm giờ), nghỉ giữa các hiệp */
export function singleSteps(m: Move, level: Level): Step[] {
  const sets = level === 'easy' ? Math.max(1, m.sets - 1) : m.sets
  const dose = level === 'easy' ? Math.max(5, Math.round(m.dose * 0.7)) : m.dose
  const out: Step[] = [{ kind: 'ready', moveId: m.id, sec: READY_SEC }]
  for (let s = 0; s < sets; s++) {
    const note = [sets > 1 ? `Hiệp ${s + 1}/${sets}` : '', m.perSide ? 'mỗi bên' : ''].filter(Boolean).join(' · ')
    // bài giữ hai bên: đếm cả hai bên trong một bước
    out.push(
      m.unit === 'sec'
        ? { kind: 'work', moveId: m.id, sec: dose * (m.perSide ? 2 : 1), note: m.perSide ? `${note} — đổi bên giữa chừng` : note }
        : { kind: 'work', moveId: m.id, reps: dose, note: note || undefined },
    )
    if (s < sets - 1) out.push({ kind: 'rest', moveId: m.id, sec: SET_REST_SEC })
  }
  return out
}

/** Tổng giây có giờ (bước tính lần không cộng) */
export const stepsSec = (steps: readonly Step[]) => steps.reduce((a, s) => a + (s.sec ?? 0), 0)

/** Động tác của bước Tập kế tiếp sau bước i (giờ nghỉ hiện "Tiếp theo") */
export function nextWork(steps: readonly Step[], i: number): Step | undefined {
  return steps.slice(i + 1).find((s) => s.kind === 'work')
}

/** Số bước Tập đã xong khi đang ở bước i (bước i chưa tính) */
export const workDone = (steps: readonly Step[], i: number) => steps.slice(0, i).filter((s) => s.kind === 'work').length

/** Tên phiên Vận động trong Lịch sử: mã buổi ('abs7') hoặc 'one:<mã động tác>' */
export function moveSessionName(id: string): string {
  if (id.startsWith('one:')) return findMove(id.slice(4))?.name ?? 'Vận động'
  return findRoutine(id)?.name ?? 'Vận động'
}

/** Lưu ý an toàn chung, hiện ở trang và trước mỗi buổi (PRD-001 mục 7) */
export const MOVE_SAFETY = [
  'Khởi động nhẹ trước; tập trên nền không trơn.',
  'Đau lưng, đau ngực, chóng mặt hay khó thở → dừng lại ngay.',
  'Có bệnh tim, huyết áp cao, đang mang thai hoặc vừa phẫu thuật → hỏi bác sĩ trước khi tập.',
]
