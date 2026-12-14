/**
 * Danh mục bài tập (dữ liệu, không logic) — chạy bằng máy nhịp lib/rhythm.ts.
 *  - Kegel: chép GIỮ NGUYÊN nội dung artifact "Tập kiểm soát" của anh (PRD-000 mục 3.2, anh chốt 14/12/2026): 6 bài,
 *    lộ trình 8 tuần, kỹ thuật kiểm soát, tập đúng cách, khi nào gặp bác sĩ, phím tắt.
 *  - Thở: hộp 4-4-4-4, 4-7-8, thở bụng 4/6. Thiền: hẹn giờ 5–20 phút có chuông.
 * Nguồn khuyến nghị: docs/features/kegel.md, docs/features/tho-thien.md. Không chẩn đoán, không thay tư vấn y khoa.
 */
import { RELAX_NAMES } from './relax'
import { moveSessionName } from './routines'
import type { RhythmProgram } from './rhythm'

export interface Exercise extends RhythmProgram {
  id: string
  name: string
  desc: string
}

/** 6 bài Kegel (thứ tự = phím 1–6). Bài "Thở" của Kegel giữ để giống artifact. */
export const KEGEL: readonly Exercise[] = [
  {
    id: 'basic',
    name: 'Cơ bản',
    phases: [
      { kind: 'squeeze', sec: 3 },
      { kind: 'release', sec: 3 },
    ],
    reps: 10,
    desc: 'Siết 3 giây, thả 3 giây, 10 lần. Phù hợp tuần 1–2.',
  },
  {
    id: 'mid',
    name: 'Trung bình',
    phases: [
      { kind: 'squeeze', sec: 5 },
      { kind: 'release', sec: 5 },
    ],
    reps: 10,
    desc: 'Siết 5 giây, thả 5 giây, 10 lần. Tuần 3–4.',
  },
  {
    id: 'adv',
    name: 'Nâng cao',
    phases: [
      { kind: 'squeeze', sec: 10, label: 'Giữ siết' },
      { kind: 'release', sec: 10 },
    ],
    reps: 10,
    desc: 'Giữ 10 giây, thả 10 giây, 10 lần. Từ tuần 5.',
  },
  {
    id: 'quick',
    name: 'Nhanh',
    phases: [
      { kind: 'squeeze', sec: 1 },
      { kind: 'release', sec: 1 },
    ],
    reps: 20,
    desc: 'Siết và thả nhanh 1 giây, 20 lần. Luyện phản xạ siết kịp lúc.',
  },
  {
    id: 'relax',
    name: 'Thả lỏng',
    phases: [
      { kind: 'inhale', sec: 5, label: 'Hít vào, thả lỏng' },
      { kind: 'exhale', sec: 5 },
    ],
    reps: 8,
    desc: 'Hít vào và thả lỏng hoàn toàn cơ sàn chậu, rồi thở ra trở về tự nhiên. Giúp cơ bớt căng.',
  },
  {
    id: 'breath',
    name: 'Thở',
    phases: [
      { kind: 'inhale', sec: 4 },
      { kind: 'exhale', sec: 6 },
    ],
    reps: 8,
    desc: 'Hít bằng bụng 4 giây, thở ra chậm 6 giây. Giúp thư giãn và bớt lo lắng.',
  },
]

/** Mục tiêu mặc định (artifact): 3 hiệp đủ bài mỗi ngày */
export const KEGEL_DAILY = 3

/** Lộ trình 8 tuần — [tiêu đề, nội dung] */
export const KEGEL_PATH: readonly [string, string][] = [
  ['Tuần 1–2', 'Cơ bản ×3 hiệp mỗi ngày, tập khi nằm.'],
  ['Tuần 3–4', 'Trung bình ×3 và 1 hiệp Nhanh, tập khi ngồi.'],
  ['Tuần 5–8', 'Nâng cao ×2 và Nhanh ×1, tập khi đứng. Kết thúc bằng Thả lỏng.'],
  ['Duy trì', '2–3 hiệp mỗi ngày, bắt đầu luyện kỹ thuật Dừng – bắt đầu.'],
]

/** Kỹ thuật kiểm soát — [biểu tượng, tiêu đề, các bước] */
export const KEGEL_TECHNIQUES: readonly { icon: 'stop' | 'hand' | 'mind'; title: string; steps: string[] }[] = [
  {
    icon: 'stop',
    title: 'Dừng – bắt đầu',
    steps: [
      'Khi cảm thấy sắp mất kiểm soát, tạm dừng lại.',
      'Chờ khoảng 30 giây đến khi cảm giác dịu xuống.',
      'Tiếp tục, lặp lại 3–4 lần.',
      'Nên luyện một mình trước cho quen.',
    ],
  },
  {
    icon: 'hand',
    title: 'Siết giữ',
    steps: [
      'Khi sắp tới ngưỡng, tạm dừng.',
      'Siết mạnh cơ sàn chậu và giữ 5–10 giây (bài Nâng cao giúp luyện phần này).',
      'Thả lỏng, thở chậm khoảng 30 giây rồi tiếp tục.',
    ],
  },
  {
    icon: 'mind',
    title: 'Thở và nhận biết',
    steps: [
      'Thở bụng chậm (bài Thở) giúp cơ thể bình tĩnh lại.',
      'Tự chấm mức cảm giác từ 1 đến 10, tạm dừng ở mức 7–8.',
      'Thả lỏng cơ sàn chậu quan trọng ngang với siết.',
      'Đổi nhịp, đổi tư thế thay vì giữ một cường độ liên tục.',
    ],
  },
]

export const KEGEL_HOW: readonly string[] = [
  'Cơ cần tập là nhóm cơ bạn dùng để nín tiểu. Chỉ thử nín tiểu một lần để nhận biết, không tập khi đang đi tiểu.',
  'Đi tiểu trước khi tập để bàng quang trống.',
  'Thở đều. Không gồng bụng, mông hay đùi.',
  'Đều đặn mỗi ngày quan trọng hơn tập thật nặng.',
  'Ngủ đủ, vận động, bớt rượu và căng thẳng cũng giúp ích.',
]

export const KEGEL_DOCTOR: readonly string[] = [
  'Thường xuyên khó kiểm soát và điều đó làm bạn lo lắng.',
  'Đau vùng chậu hoặc đau khi tập.',
  'Kèm tiểu khó, tiểu buốt hoặc vấn đề sức khỏe khác.',
  'Tập đều 2–3 tháng mà không cải thiện.',
]

/** Bài thở có nhịp (trang Thở & Thiền) — mỗi bài ~2 phút */
export const BREATHS: readonly Exercise[] = [
  {
    id: 'box',
    name: 'Thở hộp 4-4-4-4',
    phases: [
      { kind: 'inhale', sec: 4 },
      { kind: 'hold', sec: 4 },
      { kind: 'exhale', sec: 4 },
      { kind: 'holdEmpty', sec: 4 },
    ],
    reps: 8,
    desc: 'Hít 4 – giữ 4 – thở ra 4 – giữ 4. Giúp bình tĩnh, lấy lại tập trung (trước họp, khi căng thẳng).',
  },
  {
    id: '478',
    name: 'Thở 4-7-8',
    phases: [
      { kind: 'inhale', sec: 4, label: 'Hít bằng mũi' },
      { kind: 'hold', sec: 7 },
      { kind: 'exhale', sec: 8, label: 'Thở ra bằng miệng' },
    ],
    reps: 4,
    desc: 'Hít 4 – giữ 7 – thở ra 8. Thở ra dài giúp thư giãn, dễ ngủ. Mới tập chỉ làm 4 vòng; chóng mặt thì dừng.',
  },
  {
    id: 'belly',
    name: 'Thở bụng 4/6',
    phases: [
      { kind: 'inhale', sec: 4 },
      { kind: 'exhale', sec: 6 },
    ],
    reps: 12,
    desc: 'Hít bằng bụng 4 giây, thở ra chậm 6 giây (khoảng 6 nhịp mỗi phút). Nhẹ nhàng, tập lúc nào cũng được.',
  },
]

/** Thiền hẹn giờ: số phút có sẵn */
export const MEDITATE_MINUTES = [5, 10, 15, 20] as const
/** Chuông giữa chừng: 0 = không, còn lại = mỗi N phút (chia hết mọi lựa chọn ở trên → không có vòng lẻ) */
export const MEDITATE_INTERVALS = [0, 1, 5] as const

export const findKegel = (id: string) => KEGEL.find((e) => e.id === id)
export const findBreath = (id: string) => BREATHS.find((e) => e.id === id)

/** Tên bài theo loại + mã (danh sách lịch sử) */
export function exerciseName(kind: string, id: string): string {
  if (kind === 'kegel') return `Kegel · ${findKegel(id)?.name ?? id}`
  if (kind === 'breath') return findBreath(id)?.name ?? 'Bài thở'
  if (kind === 'meditate') return RELAX_NAMES[id] ?? 'Thiền'
  if (kind === 'focus') return 'Tập trung'
  if (kind === 'move') return moveSessionName(id)
  return id
}
