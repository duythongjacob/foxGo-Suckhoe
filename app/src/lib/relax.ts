/**
 * Bài giảm stress (PRD-002) — dữ liệu + dựng chương trình cho máy nhịp (hàm thuần, có test):
 *  - Bình tĩnh: thở hộp 4-4-4-4 × 8 vòng (~2 phút) + câu trấn an đổi mỗi vòng.
 *  - Thả lỏng cơ tiến dần (theo Jacobson, rút gọn 12 nhóm): mỗi nhóm Chuẩn bị 5 giây → Siết 5 giây → Thả 15 giây.
 *  - Quét cơ thể 5 / 10 phút: 10 vùng từ đỉnh đầu xuống bàn chân, chỉ quan sát.
 *  - 5-4-3-2-1: 5 bước bấm "Tiếp" (không đếm giờ).
 * Mức căng thẳng trước / sau (1–5, tùy chọn) lưu trên phiên `stressBefore` / `stressAfter`.
 * Chữ mình tự viết, tham khảo nguồn công khai (Jacobson; WHO "Doing What Matters in Times of Stress" 2020) — không
 * chép nguyên văn. Không chẩn đoán. Tài liệu: docs/features/giam-stress.md.
 */
import type { RhythmPhase, RhythmProgram } from './rhythm'
import type { Session } from './types'

/** Vùng trên hình người (components/BodyMap.tsx) */
export type Region =
  | 'head'
  | 'face'
  | 'neck'
  | 'shoulders'
  | 'arms'
  | 'hands'
  | 'chest'
  | 'belly'
  | 'hips'
  | 'thighs'
  | 'calves'
  | 'feet'

export const ALL_REGIONS: Region[] = [
  'head',
  'face',
  'neck',
  'shoulders',
  'arms',
  'hands',
  'chest',
  'belly',
  'hips',
  'thighs',
  'calves',
  'feet',
]

/** Chương trình máy nhịp kèm vùng + lời nhắc cho TỪNG pha (reps luôn 1 → chỉ số pha = vị trí trong mảng) */
export interface RelaxProgram extends RhythmProgram {
  regions: Region[][]
  cues: string[]
}

// ---------- Bình tĩnh ----------
export const CALM_PHASES: RhythmPhase[] = [
  { kind: 'inhale', sec: 4 },
  { kind: 'hold', sec: 4 },
  { kind: 'exhale', sec: 4 },
  { kind: 'holdEmpty', sec: 4 },
]
export const CALM_PROGRAM: RhythmProgram = { phases: CALM_PHASES, reps: 8 }

/** Câu trấn an — đổi mỗi vòng thở */
export const CALM_LINES = [
  'Bạn đang ở đây, ngay lúc này.',
  'Không cần làm gì khác — chỉ thở thôi.',
  'Cảm giác này rồi sẽ qua.',
  'Vai thả xuống, hàm thả lỏng.',
  'Mỗi hơi thở ra mang bớt căng thẳng đi.',
  'Bạn đã vượt qua nhiều ngày khó rồi.',
  'Từng việc một, từng bước một.',
  'Bàn chân chạm sàn, cơ thể được đỡ.',
  'Chậm lại một chút cũng không sao.',
  'Bạn đang làm tốt.',
]

// ---------- Thả lỏng cơ tiến dần ----------
export interface MuscleGroup {
  id: string
  name: string
  /** Cách siết */
  cue: string
  region: Region[]
}

export const PMR_GROUPS: MuscleGroup[] = [
  { id: 'feet', name: 'Bàn chân', cue: 'Quặp các ngón chân xuống', region: ['feet'] },
  { id: 'calves', name: 'Bắp chân', cue: 'Kéo mũi chân về phía mặt', region: ['calves'] },
  { id: 'thighs', name: 'Đùi', cue: 'Ép hai đùi vào nhau, duỗi gối', region: ['thighs'] },
  { id: 'hips', name: 'Mông', cue: 'Siết chặt mông', region: ['hips'] },
  { id: 'belly', name: 'Bụng', cue: 'Hóp và siết bụng (mang thai: bỏ qua nhóm này)', region: ['belly'] },
  { id: 'hands', name: 'Bàn tay', cue: 'Nắm chặt hai bàn tay', region: ['hands'] },
  { id: 'arms', name: 'Cánh tay', cue: 'Co tay, gồng bắp tay', region: ['arms'] },
  { id: 'shoulders', name: 'Vai', cue: 'Nhún vai lên sát tai', region: ['shoulders'] },
  { id: 'neck', name: 'Cổ', cue: 'Ép nhẹ cằm về phía ngực', region: ['neck'] },
  { id: 'jaw', name: 'Hàm', cue: 'Cắn nhẹ răng, mím môi', region: ['face'] },
  { id: 'eyes', name: 'Mắt', cue: 'Nhắm chặt mắt', region: ['face'] },
  { id: 'forehead', name: 'Trán', cue: 'Nhướn mày cao, nhăn trán', region: ['head'] },
]

export const PMR_PREP_SEC = 5
export const PMR_TENSE_SEC = 5
export const PMR_RELEASE_SEC = 15
const PMR_INTRO_SEC = 20
const PMR_OUTRO_SEC = 40

/** Thả lỏng cơ: mở đầu thở chậm → 12 nhóm (chuẩn bị · siết · thả) → thả lỏng toàn thân. ~6 phút. */
export function pmrProgram(): RelaxProgram {
  const phases: RhythmPhase[] = [{ kind: 'hold', sec: PMR_INTRO_SEC, label: 'Ngồi / nằm thoải mái' }]
  const regions: Region[][] = [[]]
  const cues = ['Nhắm mắt nếu muốn, thở chậm vài hơi. Siết vừa sức — khoảng 70%, không đau.']
  for (const g of PMR_GROUPS) {
    phases.push(
      { kind: 'holdEmpty', sec: PMR_PREP_SEC, label: `Tiếp: ${g.name}` },
      { kind: 'squeeze', sec: PMR_TENSE_SEC, label: `Siết ${g.name.toLowerCase()}` },
      { kind: 'release', sec: PMR_RELEASE_SEC, label: 'Thả ra' },
    )
    regions.push(g.region, g.region, g.region)
    cues.push(
      `Chú ý vào ${g.name.toLowerCase()}. Vùng đang đau / chấn thương → chỉ tưởng tượng siết.`,
      `${g.cue}. Giữ… vẫn thở đều.`,
      'Buông hẳn ra. Cảm nhận sự khác biệt giữa căng và chùng.',
    )
  }
  phases.push({ kind: 'hold', sec: PMR_OUTRO_SEC, label: 'Thả lỏng toàn thân' })
  regions.push(ALL_REGIONS)
  cues.push('Cả cơ thể nặng và ấm dần. Thở chậm, ở lại với cảm giác này.')
  return { phases, reps: 1, regions, cues }
}

// ---------- Quét cơ thể ----------
export const SCAN_REGIONS: { name: string; cue: string; region: Region[] }[] = [
  { name: 'Đỉnh đầu', cue: 'Để ý cảm giác ở da đầu — ấm, mát, ngứa, hay không có gì cũng được.', region: ['head'] },
  { name: 'Khuôn mặt', cue: 'Trán, mắt, má, hàm. Có chỗ nào đang gồng không? Chỉ nhận ra thôi.', region: ['face'] },
  { name: 'Cổ & họng', cue: 'Cảm nhận hơi thở đi qua cổ họng.', region: ['neck'] },
  { name: 'Vai', cue: 'Vai thường gánh căng thẳng. Để ý, rồi cho phép chúng hạ xuống.', region: ['shoulders'] },
  { name: 'Cánh tay & bàn tay', cue: 'Từ bắp tay xuống đầu ngón tay — nặng, nhẹ, tê, ấm.', region: ['arms', 'hands'] },
  { name: 'Ngực', cue: 'Ngực phồng lên khi hít, hạ xuống khi thở ra. Không cần đổi nhịp.', region: ['chest'] },
  { name: 'Bụng', cue: 'Bụng mềm ra theo hơi thở.', region: ['belly'] },
  { name: 'Lưng & hông', cue: 'Chỗ lưng và hông tựa vào ghế / sàn.', region: ['hips'] },
  { name: 'Đùi & gối', cue: 'Sức nặng của chân, chỗ chạm ghế hay sàn.', region: ['thighs'] },
  { name: 'Cẳng chân & bàn chân', cue: 'Bắp chân, gót, lòng bàn chân, từng ngón chân.', region: ['calves', 'feet'] },
]

export const SCAN_MINUTES = [5, 10] as const

/** Quét cơ thể `minutes` phút: chia đều cho 10 vùng (5′ → 30 giây / vùng). */
export function scanProgram(minutes: number): RelaxProgram {
  const sec = Math.max(10, Math.round((minutes * 60) / SCAN_REGIONS.length))
  return {
    phases: SCAN_REGIONS.map((r) => ({ kind: 'hold' as const, sec, label: r.name })),
    reps: 1,
    regions: SCAN_REGIONS.map((r) => r.region),
    cues: SCAN_REGIONS.map((r) => r.cue),
  }
}

// ---------- 5-4-3-2-1 ----------
export type Sense = 'eye' | 'hand' | 'ear' | 'nose' | 'mouth'

export const GROUNDING: { n: number; sense: Sense; text: string; hint: string }[] = [
  { n: 5, sense: 'eye', text: 'thứ bạn nhìn thấy', hint: 'Màu sắc, đồ vật, ánh sáng, một chi tiết nhỏ…' },
  { n: 4, sense: 'hand', text: 'thứ bạn chạm được', hint: 'Mặt bàn, vải áo, sàn dưới chân, nhiệt độ không khí…' },
  { n: 3, sense: 'ear', text: 'âm thanh bạn nghe', hint: 'Tiếng quạt, xe ngoài đường, hơi thở của chính mình…' },
  { n: 2, sense: 'nose', text: 'mùi bạn ngửi thấy', hint: 'Không thấy mùi gì? Nhớ lại một mùi bạn thích.' },
  { n: 1, sense: 'mouth', text: 'vị bạn cảm nhận', hint: 'Vị trong miệng, hoặc nhấp một ngụm nước.' },
]

// ---------- mức căng thẳng ----------
export const STRESS_LEVELS: { v: number; label: string }[] = [
  { v: 1, label: 'Thư thái' },
  { v: 2, label: 'Hơi căng' },
  { v: 3, label: 'Căng thẳng' },
  { v: 4, label: 'Rất căng' },
  { v: 5, label: 'Quá tải' },
]

/** Giá trị hợp lệ 1–5 (số nguyên) hoặc undefined */
export const cleanStress = (v: unknown): number | undefined =>
  typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 5 ? v : undefined

/** Mã bài giảm stress (phiên `kind: 'meditate'`) → tên */
export const RELAX_NAMES: Record<string, string> = {
  calm: 'Bình tĩnh',
  pmr: 'Thả lỏng cơ',
  scan5: 'Quét cơ thể 5 phút',
  scan10: 'Quét cơ thể 10 phút',
  ground: '5-4-3-2-1',
}

/** Số phiên tối thiểu có đủ trước / sau mới hiện trung bình (ít hơn thì con số dễ gây hiểu nhầm) */
export const MIN_STRESS_SAMPLES = 3

/** Trung bình mức giảm căng thẳng theo bài (chỉ phiên có cả trước & sau; bài có < 3 phiên bị bỏ). */
export function stressDrops(sessions: readonly Session[]): Map<string, { n: number; before: number; after: number }> {
  const acc = new Map<string, { n: number; b: number; a: number }>()
  for (const s of sessions) {
    const b = cleanStress(s.stressBefore)
    const a = cleanStress(s.stressAfter)
    if (b === undefined || a === undefined) continue
    const x = acc.get(s.exercise) ?? { n: 0, b: 0, a: 0 }
    x.n++
    x.b += b
    x.a += a
    acc.set(s.exercise, x)
  }
  const out = new Map<string, { n: number; before: number; after: number }>()
  const r1 = (v: number) => Math.round(v * 10) / 10
  for (const [k, x] of acc)
    if (x.n >= MIN_STRESS_SAMPLES) out.set(k, { n: x.n, before: r1(x.b / x.n), after: r1(x.a / x.n) })
  return out
}

/** Lưu ý an toàn (PRD-002 mục 7) — hiện ở trang Meditation và cuối màn Bình tĩnh */
export const STRESS_SAFETY =
  'Không thay cho tư vấn y tế. Căng thẳng, mất ngủ, buồn chán kéo dài trên 2 tuần → nên gặp bác sĩ / chuyên gia tâm lý. ' +
  'Có ý nghĩ làm hại bản thân hoặc tình huống khẩn cấp → gọi 115 hoặc tới cơ sở y tế gần nhất.'
