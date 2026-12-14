/**
 * Giao diện nguồn dữ liệu người dùng (đăng nhập + phiên tập + nhật ký + mục tiêu). Hai bản: Firestore thật
 * (`firebaseSource.ts`) và người dùng giả trong localStorage cho môi trường test (`demoSource.ts`). UI chỉ gọi qua
 * `api` trong `src/data/index.ts`. Chưa đăng nhập thì phiên tập nằm tạm trên máy (app/UserProvider.tsx, khóa
 * `fh.pending`) — đăng nhập xong mới đẩy lên. Luồng: docs/LUONG_CODE.md.
 */
import type { Goals, IsoDate, JournalEntry, Session } from '@/lib/types'

export interface AppUser {
  uid: string
  name: string
  email?: string
  photo?: string
}

type Unsub = () => void

export interface DataSource {
  /** 'demo' = môi trường test */
  kind: 'firebase' | 'demo'
  /** Đã có cấu hình (Firebase: đã điền .env.firebase.local) */
  configured: boolean
  /** Theo dõi trạng thái đăng nhập; gọi `cb` ngay khi biết */
  watchUser(cb: (u: AppUser | null) => void): Unsub
  signIn(): Promise<void>
  signOut(): Promise<void>
  /** Phiên tập từ ngày `from` (gồm) tới nay; cập nhật trực tiếp khi máy khác thêm */
  watchSessions(uid: string, from: IsoDate, cb: (list: Session[]) => void, onError: (e: Error) => void): Unsub
  addSession(uid: string, s: Session): Promise<void>
  /** Nhật ký từ ngày `from` (gồm) tới nay */
  watchJournal(uid: string, from: IsoDate, cb: (list: JournalEntry[]) => void, onError: (e: Error) => void): Unsub
  saveJournal(uid: string, e: JournalEntry): Promise<void>
  /** Mục tiêu (chưa lưu → null, UI dùng mặc định) */
  watchGoals(uid: string, cb: (g: Goals | null) => void, onError: (e: Error) => void): Unsub
  saveGoals(uid: string, g: Goals): Promise<void>
}

/** Số ngày phiên tập / nhật ký đọc về (đủ cho biểu đồ 30 ngày + chuỗi ngày dài) */
export const HISTORY_DAYS = 90
