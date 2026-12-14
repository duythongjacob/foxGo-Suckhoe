/**
 * Nguồn dữ liệu GIẢ cho môi trường test (`npm run dev:test`, cổng 5178): người dùng "Người thử nghiệm", phiên tập +
 * nhật ký + mục tiêu lưu localStorage `fh.demo`. Lần đầu có sẵn ~3 tuần dữ liệu mẫu (cố định, không ngẫu nhiên) để xem
 * biểu đồ, chuỗi ngày. Không đụng Firebase. Cùng giao diện `DataSource` với bản thật.
 */
import { addDays, toIso } from '@/lib/dates'
import { normalizeGoals } from '@/lib/sessions'
import type { Goals, JournalEntry, Session } from '@/lib/types'
import type { AppUser, DataSource } from './source'

const KEY = 'fh.demo'
/** Tên giả kiểu Việt (lời chào lấy chữ cuối → "An") */
const USER: AppUser = { uid: 'demo', name: 'Thử Nghiệm An', email: 'thu-nghiem@example.com' }

interface DemoState {
  signedIn: boolean
  sessions: Record<string, Session>
  journal: Record<string, JournalEntry>
  goals: Goals | null
}

/** ~3 tuần dữ liệu mẫu kết thúc hôm qua — hôm nay để trống cho người thử tự tập */
function seed(): DemoState {
  const today = toIso(new Date())
  const sessions: Record<string, Session> = {}
  const journal: Record<string, JournalEntry> = {}
  const add = (s: Omit<Session, 'id'>) => {
    const id = `seed-${s.date}-${s.kind}-${s.startedAt}`
    sessions[id] = { ...s, id }
  }
  for (let i = 1; i <= 21; i++) {
    const date = addDays(today, -i)
    const t0 = new Date(`${date}T07:00:00`).getTime()
    if (i % 6 === 5) continue // vài ngày nghỉ
    const sets = i % 3 === 0 ? 2 : 3
    for (let k = 0; k < sets; k++)
      add({ kind: 'kegel', exercise: i > 14 ? 'basic' : 'mid', date, startedAt: t0 + k * 600_000, durationSec: 60 + (i > 14 ? 0 : 40), reps: 10, done: true })
    if (i % 2 === 0) add({ kind: 'breath', exercise: 'box', date, startedAt: t0 + 3_600_000, durationSec: 128, reps: 8, done: true })
    if (i % 3 === 1) add({ kind: 'meditate', exercise: 'timer', date, startedAt: t0 + 50_400_000, durationSec: 600, done: true })
    // bài thả lỏng có mức căng thẳng trước / sau (PRD-002) → thẻ trung bình ở Meditation có số
    if (i % 3 === 2) add({ kind: 'meditate', exercise: ['pmr', 'scan5'][i % 2], date, startedAt: t0 + 79_200_000, durationSec: i % 2 ? 300 : 360, reps: i % 2 ? 10 : 38, done: true, stressBefore: 3 + (i % 3 === 2 ? 1 : 0), stressAfter: 2 - (i % 2) })
    if (i % 3 !== 2)
      add({ kind: 'move', exercise: ['abs7', 'full10', 'morning5', 'office5'][i % 4], date, startedAt: t0 + 36_000_000, durationSec: [400, 600, 300, 290][i % 4], reps: [7, 12, 8, 7][i % 4], done: true })
    if (i % 4 !== 0) add({ kind: 'focus', exercise: 'pomodoro', date, startedAt: t0 + 7_200_000, durationSec: 1500 * (1 + (i % 3)), done: true })
    journal[date] = {
      date,
      sleepFrom: i % 2 ? '23:15' : '22:45',
      sleepTo: i % 3 ? '06:30' : '07:00',
      waterCups: 4 + (i % 5),
      weightKg: Math.round((68.4 - i * 0.05) * 10) / 10,
      mood: 2 + (i % 4),
      // đánh giá ngày mẫu (PRD-005) — số giả, dao động để báo cáo xu hướng có hình
      ...(i % 7 === 3 ? {} : { dayMood: 4 + ((i * 3) % 6), dayEnergy: 3 + ((i * 5) % 7), daySleep: i % 2 ? 6 : 8, dayStress: 2 + ((i * 4) % 7) }),
      updatedAt: t0,
    }
  }
  return { signedIn: true, sessions, journal, goals: null }
}

function load(): DemoState {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<DemoState> | null
    if (s && typeof s === 'object' && s.sessions)
      return {
        signedIn: s.signedIn !== false,
        sessions: s.sessions,
        journal: s.journal ?? {},
        goals: s.goals ? normalizeGoals(s.goals) : null,
      }
  } catch {
    // hỏng → bắt đầu lại
  }
  return seed()
}

// Đọc lười (lần đầu dùng), KHÔNG đọc lúc nạp module: module không có tác dụng phụ thì bản build Firebase bỏ hẳn được
// file này (tree-shaking) — người dùng giả không lọt vào bundle web.
let cached: DemoState | null = null
const listeners = new Set<() => void>()
const get = (): DemoState => (cached ??= load())

function commit(next: DemoState) {
  cached = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // đầy bộ nhớ → chỉ giữ trong phiên
  }
  // chạy sau, như Firestore (không gọi lại đồng bộ trong lúc đang ghi)
  queueMicrotask(() => listeners.forEach((l) => l()))
}

function watch(fn: () => void): () => void {
  listeners.add(fn)
  fn()
  return () => void listeners.delete(fn)
}

export const demoSource: DataSource = {
  kind: 'demo',
  configured: true,
  watchUser: (cb) => watch(() => cb(get().signedIn ? USER : null)),
  signIn: async () => commit({ ...get(), signedIn: true }),
  signOut: async () => commit({ ...get(), signedIn: false }),
  watchSessions: (_uid, from, cb) =>
    watch(() =>
      cb(
        Object.values(get().sessions)
          .filter((s) => s.date >= from)
          .sort((a, b) => a.startedAt - b.startedAt),
      ),
    ),
  addSession: async (_uid, s) => commit({ ...get(), sessions: { ...get().sessions, [s.id]: s } }),
  watchJournal: (_uid, from, cb) =>
    watch(() =>
      cb(
        Object.values(get().journal)
          .filter((e) => e.date >= from)
          .sort((a, b) => a.date.localeCompare(b.date)),
      ),
    ),
  saveJournal: async (_uid, e) => commit({ ...get(), journal: { ...get().journal, [e.date]: e } }),
  watchGoals: (_uid, cb) => watch(() => cb(get().goals)),
  saveGoals: async (_uid, g) => commit({ ...get(), goals: g }),
}
