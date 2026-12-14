/**
 * Kiểu dữ liệu dùng chung của Fox.SứcKhỏe (PRD-000 mục 5). Phiên tập + nhật ký + mục tiêu lưu Firestore
 * `users/{uid}/…` (bản thật) hoặc localStorage (môi trường test / chưa đăng nhập). Không có dữ liệu nào lấy từ mạng ngoài.
 */

/** Ngày theo giờ máy, dạng 'YYYY-MM-DD' */
export type IsoDate = string

/** Loại bài: Kegel, thở có nhịp, thiền hẹn giờ, tập trung (Pomodoro), vận động (PRD-001) */
export type SessionKind = 'kegel' | 'breath' | 'meditate' | 'focus' | 'move'

/** Một phiên tập đã xong (hoặc dừng giữa chừng ≥ 30 giây). Chỉ thêm, không sửa. */
export interface Session {
  id: string
  kind: SessionKind
  /** Mã bài trong loại (VD 'basic', 'box', 'timer'; vận động: mã buổi 'abs7' hoặc 'one:<mã động tác>') */
  exercise: string
  /** Ngày tập (giờ máy) — để gom theo ngày mà không phải đổi múi giờ */
  date: IsoDate
  startedAt: number
  durationSec: number
  /** Số lần lặp đã làm (Kegel, thở) / số động tác đã làm (vận động) */
  reps?: number
  /** Làm đủ cả bài */
  done: boolean
  /** Mức căng thẳng 1–5 trước / sau bài giảm stress (PRD-002, tùy chọn) */
  stressBefore?: number
  stressAfter?: number
}

/** Nhật ký một ngày — mọi trường đều tùy chọn, ghi bao nhiêu cũng được */
export interface JournalEntry {
  date: IsoDate
  /** Giờ đi ngủ 'HH:mm' (tối hôm trước) */
  sleepFrom?: string
  /** Giờ dậy 'HH:mm' */
  sleepTo?: string
  waterCups?: number
  /** Giờ từng ly bấm nút Uống (ms, tăng dần, ≤ 30, không nhiều hơn waterCups) — PRD-006 lib/water.ts */
  waterAt?: number[]
  weightKg?: number
  /** Tâm trạng 1 (tệ) – 5 (rất tốt) */
  mood?: number
  /** Đánh giá ngày 1–10 (PRD-005, lib/dayRating.ts): tâm trạng, năng lượng, giấc ngủ, căng thẳng (10 = rất căng) */
  dayMood?: number
  dayEnergy?: number
  daySleep?: number
  dayStress?: number
  note?: string
  updatedAt: number
}

/** Mục tiêu mỗi ngày */
export interface Goals {
  /** Số hiệp Kegel đủ bài */
  kegelSets: number
  /** Phút thở + thiền */
  calmMin: number
  /** Phút tập trung */
  focusMin: number
  /** Phút vận động (PRD-001) */
  moveMin: number
}
