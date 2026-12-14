/**
 * Context người dùng: đăng nhập, phiên tập, nhật ký, mục tiêu + thao tác ghi. Provider: `UserProvider.tsx`.
 * Tách file vì react-refresh chỉ cho file component xuất component.
 */
import { createContext, useContext } from 'react'
import type { AppUser } from '@/data'
import type { DayTotals } from '@/lib/sessions'
import type { Goals, IsoDate, JournalEntry, Session } from '@/lib/types'

/** Phiên vừa tập xong, chưa có mã / ngày (UserProvider tự điền) */
export type NewSession = Omit<Session, 'id' | 'date'>

export interface UserState {
  /** undefined = đang kiểm tra đăng nhập */
  user: AppUser | null | undefined
  /** Hôm nay (giờ máy) — tự đổi lúc qua nửa đêm */
  today: IsoDate
  /** Phiên tập 90 ngày gần nhất (đã đăng nhập: Firestore; chưa: lưu tạm trên máy) */
  sessions: Session[]
  /** Tổng theo ngày (tính sẵn từ `sessions`) */
  byDay: Map<IsoDate, DayTotals>
  /** Chuỗi ngày có bài hoàn thành */
  streak: number
  journal: Map<IsoDate, JournalEntry>
  goals: Goals
  /** Đã nhận dữ liệu lần đầu */
  ready: boolean
  /** Lưu một phiên (bỏ qua phiên < 30 giây chưa xong). Trả phiên đã lưu hoặc null. */
  addSession(s: NewSession): Session | null
  /** Lưu nhật ký một ngày; chưa đăng nhập → mời đăng nhập */
  saveJournal(e: JournalEntry): Promise<boolean>
  saveGoals(g: Goals): Promise<void>
  signIn(): Promise<void>
  signOut(): Promise<void>
}

export const UserContext = createContext<UserState | null>(null)

/** Dùng trong component bên dưới <UserProvider> */
export function useUser(): UserState {
  const v = useContext(UserContext)
  if (!v) throw new Error('useUser phải nằm trong <UserProvider>')
  return v
}
