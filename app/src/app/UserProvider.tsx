/**
 * Giữ trạng thái người dùng cho cả app: đăng nhập (Google / người thử nghiệm), phiên tập, nhật ký, mục tiêu — nghe
 * trực tiếp từ nguồn dữ liệu nên tập trên điện thoại thì máy tính thấy ngay.
 *
 * Chưa đăng nhập vẫn tập được (PRD-000 mục 3.8): phiên tập + mục tiêu lưu tạm localStorage `fh.pending` /
 * `fh.goals`; đăng nhập xong phiên tạm được đẩy lên Firestore rồi xóa khỏi máy. Nhật ký thì cần đăng nhập (dữ liệu
 * nhiều, nhạy cảm — không để lại trên máy dùng chung). Tài liệu: docs/features/dang-nhap.md, docs/features/hom-nay.md.
 */
import { App } from 'antd'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { api, type AppUser } from '@/data'
import { HISTORY_DAYS } from '@/data/source'
import { addDays, toIso } from '@/lib/dates'
import {
  DEFAULT_GOALS,
  newSessionId,
  normalizeGoals,
  shouldSave,
  streak as streakOf,
  totalsByDay,
} from '@/lib/sessions'
import type { Goals, JournalEntry, Session } from '@/lib/types'
import { UserContext, type NewSession, type UserState } from './userContext'

const PENDING_KEY = 'fh.pending'
const GOALS_KEY = 'fh.goals'

function readJson<T>(k: string, fallback: T): T {
  try {
    return (JSON.parse(localStorage.getItem(k) ?? 'null') as T) ?? fallback
  } catch {
    return fallback
  }
}
function writeJson(k: string, v: unknown) {
  try {
    if (v === null) localStorage.removeItem(k)
    else localStorage.setItem(k, JSON.stringify(v))
  } catch {
    // trình duyệt chặn lưu trữ → chỉ trong phiên
  }
}

/** Hôm nay theo giờ máy; kiểm lại mỗi phút để qua nửa đêm là đổi (trang mở cả đêm) */
function useToday() {
  const [today, setToday] = useState(() => toIso(new Date()))
  useEffect(() => {
    const t = setInterval(() => setToday(toIso(new Date())), 60_000)
    return () => clearInterval(t)
  }, [])
  return today
}

export default function UserProvider({ children }: { children: ReactNode }) {
  const { message, modal } = App.useApp()
  const today = useToday()
  const [user, setUser] = useState<AppUser | null | undefined>(undefined)
  const [remote, setRemote] = useState<Session[]>([])
  const [pending, setPending] = useState<Session[]>(() => readJson<Session[]>(PENDING_KEY, []))
  const [journalList, setJournalList] = useState<JournalEntry[]>([])
  const [remoteGoals, setRemoteGoals] = useState<Goals | null>(null)
  const [localGoals, setLocalGoals] = useState<Goals>(() => normalizeGoals(readJson(GOALS_KEY, null)))
  const [ready, setReady] = useState(false)
  const uidRef = useRef<string | null>(null)
  const from = addDays(today, -HISTORY_DAYS)

  useEffect(() => api.watchUser(setUser), [])

  useEffect(() => {
    uidRef.current = user?.uid ?? null
    if (!user) {
      setRemote([])
      setJournalList([])
      setRemoteGoals(null)
      setReady(user === null)
      return
    }
    setReady(false)
    const onError = (e: Error) => {
      setReady(true)
      message.error(`Không tải được dữ liệu: ${e.message}`)
    }
    const u1 = api.watchSessions(
      user.uid,
      from,
      (list) => {
        setRemote(list)
        setReady(true)
      },
      onError,
    )
    const u2 = api.watchJournal(user.uid, from, setJournalList, onError)
    const u3 = api.watchGoals(user.uid, setRemoteGoals, onError)
    return () => {
      u1()
      u2()
      u3()
    }
  }, [user, from, message])

  // Đăng nhập xong: đẩy phiên tập lúc chưa đăng nhập lên tài khoản rồi xóa bản tạm. Mã phiên giữ nguyên → chạy lại
  // (tab khác, mạng chập chờn) cũng không nhân đôi.
  useEffect(() => {
    if (!user || !pending.length) return
    const list = pending
    Promise.all(list.map((s) => api.addSession(user.uid, s)))
      .then(() => {
        setPending([])
        writeJson(PENDING_KEY, null)
        message.success(`Đã lưu ${list.length} phiên tập trước đó vào tài khoản.`)
      })
      .catch((e: Error) => message.error(`Chưa đẩy được phiên tập lên: ${e.message}`))
  }, [user, pending, message])

  const sessions = useMemo(() => {
    // gộp phiên tạm (chưa đẩy xong) để số liệu hôm nay không "nhảy lùi" lúc vừa đăng nhập
    const ids = new Set(remote.map((s) => s.id))
    return [...remote, ...pending.filter((s) => !ids.has(s.id))].filter((s) => s.date >= from)
  }, [remote, pending, from])
  const byDay = useMemo(() => totalsByDay(sessions), [sessions])
  const streak = useMemo(() => streakOf(byDay, today), [byDay, today])
  const journal = useMemo(() => new Map(journalList.map((e) => [e.date, e])), [journalList])
  const goals = user ? (remoteGoals ?? localGoals ?? DEFAULT_GOALS) : localGoals

  const signIn = useCallback(async () => {
    if (!api.configured) {
      message.warning('Chưa cấu hình Firebase — điền app/.env.firebase.local (xem docs/BAO_TRI.md).')
      return
    }
    try {
      await api.signIn()
    } catch (e) {
      message.error(`Đăng nhập không được: ${(e as Error).message}`)
    }
  }, [message])

  const signOut = useCallback(async () => {
    try {
      await api.signOut()
    } catch (e) {
      message.error(`Đăng xuất không được: ${(e as Error).message}`)
    }
  }, [message])

  const addSession = useCallback(
    (n: NewSession): Session | null => {
      if (!shouldSave(n.durationSec, n.done)) return null
      const s: Session = { ...n, id: newSessionId(n.startedAt), date: toIso(n.startedAt) }
      const uid = uidRef.current
      if (!uid) {
        setPending((p) => {
          const next = [...p, s]
          writeJson(PENDING_KEY, next)
          return next
        })
        return s
      }
      // Vì sao không await: Firestore ghi vào cache trước rồi tự gửi (kể cả lúc mất mạng); chờ thì nút "Xong" khựng.
      api.addSession(uid, s).catch((e: Error) => message.error(`Không lưu được phiên tập: ${e.message}`))
      return s
    },
    [message],
  )

  const saveJournal = useCallback(
    async (e: JournalEntry) => {
      const uid = uidRef.current
      if (!uid) {
        modal.confirm({
          title: 'Đăng nhập để lưu nhật ký',
          content:
            'Nhật ký sức khỏe được lưu theo tài khoản Google, chỉ bạn xem được — không để lại trên máy dùng chung.',
          okText: 'Đăng nhập với Google',
          cancelText: 'Để sau',
          onOk: signIn,
        })
        return false
      }
      try {
        await api.saveJournal(uid, e)
        return true
      } catch (err) {
        message.error(`Không lưu được nhật ký: ${(err as Error).message}`)
        return false
      }
    },
    [message, modal, signIn],
  )

  const saveGoals = useCallback(
    async (g: Goals) => {
      const clean = normalizeGoals(g)
      setLocalGoals(clean)
      writeJson(GOALS_KEY, clean)
      const uid = uidRef.current
      if (!uid) return
      try {
        await api.saveGoals(uid, clean)
      } catch (e) {
        message.error(`Không lưu được mục tiêu: ${(e as Error).message}`)
      }
    },
    [message],
  )

  const value = useMemo<UserState>(
    () => ({
      user,
      today,
      sessions,
      byDay,
      streak,
      journal,
      goals,
      ready,
      addSession,
      saveJournal,
      saveGoals,
      signIn,
      signOut,
    }),
    [user, today, sessions, byDay, streak, journal, goals, ready, addSession, saveJournal, saveGoals, signIn, signOut],
  )

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>
}
