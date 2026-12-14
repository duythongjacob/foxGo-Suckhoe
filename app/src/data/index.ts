/**
 * Chọn nguồn dữ liệu theo chế độ build: `VITE_BACKEND=demo` (môi trường test) → người dùng giả, còn lại → Firebase.
 * Vite thay biến lúc build nên bản web không chứa nhánh demo và ngược lại.
 */
import { demoSource } from './demoSource'
import { firebaseSource } from './firebaseSource'
import type { DataSource } from './source'

export const api: DataSource = import.meta.env.VITE_BACKEND === 'demo' ? demoSource : firebaseSource
export const isTestEnv = import.meta.env.VITE_APP_ENV === 'test'
export type { AppUser } from './source'
