/** Số phiên bản lấy từ package.json lúc build (vite.config.ts → define). */
declare const __APP_VERSION__: string

interface ImportMetaEnv {
  /** 'firebase' (bản thật) | 'demo' (môi trường test) */
  readonly VITE_BACKEND?: string
  /** 'test' khi chạy `npm run dev:test` */
  readonly VITE_APP_ENV?: string
  readonly VITE_FIREBASE_API_KEY?: string
  readonly VITE_FIREBASE_AUTH_DOMAIN?: string
  readonly VITE_FIREBASE_PROJECT_ID?: string
  readonly VITE_FIREBASE_STORAGE_BUCKET?: string
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID?: string
  readonly VITE_FIREBASE_APP_ID?: string
}
