// BẢN CHÉP từ shared/foxgo-apps — sửa ở gốc rồi chạy: node tools/sync-foxgo-shared.mjs · sha256:9d153182a59468f66ef20e5ad610ae1d630715c78890a09ef1b860dd972e7b4c
/**
 * FD-017: kiểm bản chép `src/shared/foxgo/` của app (chạy: `npm run check:shared`, nằm trong `npm run check`).
 *  - file bị sửa tay (sha256 nội dung khác mã ở dòng đầu) → lỗi
 *  - có thư mục gốc `shared/foxgo-apps/` (tìm ngược lên tối đa 6 cấp) → lỗi nếu khác bản gốc / thiếu file
 *  - không có gốc (repo app mở riêng) → chỉ kiểm mã băm
 * Sửa: đổi ở `shared/foxgo-apps/` rồi chạy `node tools/sync-foxgo-shared.mjs` ở gốc dự án.
 */
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const MARK = 'BẢN CHÉP từ shared/foxgo-apps'
const FIX = 'chạy: node tools/sync-foxgo-shared.mjs (ở gốc dự án)'
/** Đổi CRLF → LF trước khi so: git trên Windows (autocrlf) có thể đổi xuống dòng khi checkout */
const lf = (s) => s.replace(/\r\n/g, '\n')
const sha = (s) => createHash('sha256').update(lf(s)).digest('hex')

/** Tìm thư mục gốc `shared/foxgo-apps/` ngược lên từ bản chép; không thấy → null */
function findSource() {
  let d = dirname(HERE)
  for (let i = 0; i < 6; i++) {
    const p = join(d, 'shared', 'foxgo-apps')
    if (p !== HERE && existsSync(p)) return p
    d = dirname(d)
  }
  return null
}

const errors = []
const source = findSource()
const copies = readdirSync(HERE).filter((f) => readFileSync(join(HERE, f), 'utf8').includes(MARK))
for (const f of copies) {
  const text = readFileSync(join(HERE, f), 'utf8')
  const nl = text.indexOf('\n')
  const head = text.slice(0, nl).replace(/\r$/, '')
  const body = text.slice(nl + 1)
  const hash = /sha256:([0-9a-f]{64})/.exec(head)?.[1]
  if (!head.includes(MARK) || !hash) errors.push(`${f}: thiếu dòng đầu BẢN CHÉP`)
  else if (sha(body) !== hash) errors.push(`${f}: bị sửa tay (mã băm không khớp)`)
  if (source && existsSync(join(source, f)) && lf(readFileSync(join(source, f), 'utf8')) !== lf(body))
    errors.push(`${f}: lệch bản gốc shared/foxgo-apps`)
}
if (source) {
  for (const f of readdirSync(source))
    if (f !== 'README.md' && !copies.includes(f)) errors.push(`${f}: có ở bản gốc nhưng thiếu bản chép`)
}

if (errors.length) {
  for (const e of errors) console.error(`✗ shared/foxgo — ${e}`)
  console.error(`  → ${FIX}`)
  process.exit(1)
}
console.log(`✓ shared/foxgo khớp${source ? ' bản gốc' : ' (chỉ kiểm mã băm — không thấy thư mục gốc)'}`)
