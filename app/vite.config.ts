import { defineConfig } from 'vitest/config'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'

const pkg = JSON.parse(fs.readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as {
  version: string
}

/** Đường dẫn thật (đúng chữ hoa ổ đĩa) — tránh Vite coi file là "ngoài root" trên Windows (bài học từ Fox.TàiChính). */
const real = (u: URL) => fs.realpathSync.native(fileURLToPath(u))

// Fox.SứcKhỏe. Chế độ (--mode): firebase = Firestore thật (.env.firebase.local) · test = người dùng giả (.env.test)
// Cổng: 5177 thật / 5178 test (../../docs/MA_APP.md).
export default defineConfig(({ mode }) => ({
  root: real(new URL('.', import.meta.url)),
  plugins: [react()],
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  resolve: { alias: { '@': real(new URL('./src', import.meta.url)) } },
  server: { host: 'localhost', port: mode === 'test' ? 5178 : 5177, strictPort: true },
  preview: { host: 'localhost', port: 4177 },
  build: { chunkSizeWarningLimit: 1500 },
  test: { environment: 'node', include: ['src/**/*.test.ts'] },
}))
