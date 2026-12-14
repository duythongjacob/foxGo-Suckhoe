/**
 * Nguồn dữ liệu Firebase (project `foxgo-suckhoe` — PRD-000, anh tạo): đăng nhập Google + Firestore
 * `users/{uid}/sessions/{id}`, `users/{uid}/journal/{YYYY-MM-DD}`, `users/{uid}/settings/main`. Có cache offline
 * (IndexedDB) — tập lúc mất mạng vẫn ghi, có mạng tự gửi. Không dùng Analytics. Luật bảo mật: app/firestore.rules.
 * Dữ liệu sức khỏe nhạy cảm: không log nội dung, không gửi đi đâu khác. Tài liệu: docs/features/dang-nhap.md.
 */
import { initializeApp, type FirebaseApp } from 'firebase/app'
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut as fbSignOut,
  type Auth,
} from 'firebase/auth'
import {
  collection,
  doc,
  initializeFirestore,
  onSnapshot,
  orderBy,
  persistentLocalCache,
  persistentMultipleTabManager,
  query,
  setDoc,
  where,
  type Firestore,
} from 'firebase/firestore'
import { normalizeGoals } from '@/lib/sessions'
import type { JournalEntry, Session } from '@/lib/types'
import type { DataSource } from './source'

const env = import.meta.env
const config = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
}

const configured = Boolean(config.apiKey && config.projectId && config.appId && config.authDomain)

let app: FirebaseApp | undefined
let auth: Auth
let db: Firestore

/** Khởi tạo lười — chỉ khi cần lần đầu */
function init() {
  if (!configured)
    throw new Error('Chưa cấu hình Firebase: điền app/.env.firebase.local (xem docs/BAO_TRI.md).')
  if (!app) {
    app = initializeApp(config)
    auth = getAuth(app)
    db = initializeFirestore(app, {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
      ignoreUndefinedProperties: true,
    })
  }
}

const sessionsCol = (uid: string) => collection(db, 'users', uid, 'sessions')
const journalCol = (uid: string) => collection(db, 'users', uid, 'journal')
const settingsDoc = (uid: string) => doc(db, 'users', uid, 'settings', 'main')

export const firebaseSource: DataSource = {
  kind: 'firebase',
  configured,

  watchUser(cb) {
    if (!configured) {
      cb(null)
      return () => {}
    }
    init()
    return onAuthStateChanged(auth, (u) =>
      cb(
        u
          ? {
              uid: u.uid,
              name: u.displayName || u.email || 'Bạn',
              email: u.email ?? undefined,
              photo: u.photoURL ?? undefined,
            }
          : null,
      ),
    )
  },

  /** Popup trên máy tính; trình duyệt chặn popup (thường trên điện thoại) → chuyển sang redirect. */
  async signIn() {
    init()
    const provider = new GoogleAuthProvider()
    provider.setCustomParameters({ prompt: 'select_account' })
    try {
      await signInWithPopup(auth, provider)
    } catch (e) {
      const code = (e as { code?: string }).code
      if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment')
        await signInWithRedirect(auth, provider)
      else if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') throw e
    }
  },

  async signOut() {
    init()
    await fbSignOut(auth)
  },

  watchSessions(uid, from, cb, onError) {
    init()
    const q = query(sessionsCol(uid), where('date', '>=', from), orderBy('date'))
    return onSnapshot(q, (snap) => cb(snap.docs.map((d) => d.data() as Session)), onError)
  },

  async addSession(uid, s) {
    init()
    await setDoc(doc(sessionsCol(uid), s.id), s)
  },

  watchJournal(uid, from, cb, onError) {
    init()
    const q = query(journalCol(uid), where('date', '>=', from), orderBy('date'))
    return onSnapshot(q, (snap) => cb(snap.docs.map((d) => d.data() as JournalEntry)), onError)
  },

  async saveJournal(uid, e) {
    init()
    // ghi đè cả tài liệu ngày (không merge): trường anh xóa trắng phải mất hẳn
    await setDoc(doc(journalCol(uid), e.date), e)
  },

  watchGoals(uid, cb, onError) {
    init()
    return onSnapshot(
      settingsDoc(uid),
      (snap) => cb(snap.exists() ? normalizeGoals(snap.data().goals) : null),
      onError,
    )
  },

  async saveGoals(uid, g) {
    init()
    await setDoc(settingsDoc(uid), { goals: g, updatedAt: Date.now() }, { merge: true })
  },
}
