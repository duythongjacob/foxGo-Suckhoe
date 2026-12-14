#!/usr/bin/env node
/**
 * Phát hành phiên bản mới (chép từ FoxGo Mind; Fox.SứcKhỏe v0.1 chưa có e2e):
 *   npm run release -- <patch|minor|major|x.y.z>     chỉ chốt phiên bản (commit + tag)
 *  1. Kiểm tra: đang ở main, cây làm việc sạch, CHANGELOG có mục "## [Chưa phát hành]", tag chưa tồn tại.
 *  2. Chạy npm run check + build.
 *  4. Đặt version (package.json + package-lock.json), chốt CHANGELOG thành "## [x.y.z] - ngày".
 *  5. Commit "chore(release): vX.Y.Z" + tag vX.Y.Z.
 * `x.y.z` = đặt đúng số đó (VD lần phát hành đầu 0.1.0 khi package.json đã là 0.1.0).
 * Không có --deploy → sau đó tự chạy: npm run deploy (guard-deploy.mjs chỉ cho deploy từ main sạch có tag). Tài liệu: docs/BAO_TRI.md#phát-hành.
 */
import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sh = (cmd, opts = {}) => String(execSync(cmd, { cwd: APP, encoding: 'utf8', ...opts }) ?? '').trim()
const run = (cmd) => {
  console.log(`\n▶ ${cmd}`)
  execSync(cmd, { cwd: APP, stdio: 'inherit' })
}
const fail = (msg) => {
  console.error(`✖ ${msg}`)
  process.exit(1)
}

const args = process.argv.slice(2)
const kind = args.find((a) => !a.startsWith('--'))
const deploy = args.includes('--deploy')
const SEMVER = /^\d+\.\d+\.\d+$/
if (!kind || !(['patch', 'minor', 'major'].includes(kind) || SEMVER.test(kind)))
  fail('Cách dùng: npm run release -- <patch|minor|major|x.y.z> [--deploy]')

// 1. Kiểm tra trạng thái git & CHANGELOG
const branch = sh('git rev-parse --abbrev-ref HEAD')
if (branch !== 'main') fail(`Phải phát hành từ nhánh main (đang ở "${branch}"). Gộp nhánh tính năng vào main trước.`)
if (sh('git status --porcelain')) fail('Cây làm việc còn thay đổi chưa commit. Commit trước khi phát hành.')

const pkgPath = path.join(APP, 'package.json')
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'))
const [ma, mi, pa] = pkg.version.split('.').map(Number)
const version =
  kind === 'major'
    ? `${ma + 1}.0.0`
    : kind === 'minor'
      ? `${ma}.${mi + 1}.0`
      : kind === 'patch'
        ? `${ma}.${mi}.${pa + 1}`
        : kind
if (sh('git tag --list').split('\n').includes(`v${version}`)) fail(`Tag v${version} đã tồn tại`)

const clPath = path.join(APP, 'CHANGELOG.md')
const cl = fs.readFileSync(clPath, 'utf8')
const HEAD = '## [Chưa phát hành]'
const start = cl.indexOf(HEAD)
if (start < 0) fail('CHANGELOG.md thiếu mục "## [Chưa phát hành]"')
// tiêu đề có thể kèm chú thích trên cùng dòng (VD "— v0.1.0 (FW-000)") → nội dung bắt đầu sau hết dòng
const lineEnd = cl.indexOf('\n', start)
const after = lineEnd < 0 ? cl.length : lineEnd
const next = cl.indexOf('\n## [', after)
const body = cl.slice(after, next < 0 ? undefined : next).trim()
if (!body || body.includes('_(chưa có thay đổi)_'))
  fail('Mục "Chưa phát hành" trong CHANGELOG đang trống — ghi lại thay đổi trước.')

console.log(`Phát hành Fox.SứcKhỏe v${version} (đang là ${pkg.version})`)

// 2. Kiểm tra chất lượng
run('npm run check')
run('npm run build')

// 4. Đặt version + chốt CHANGELOG
pkg.version = version
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n')
const lockPath = path.join(APP, 'package-lock.json')
if (fs.existsSync(lockPath)) {
  const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'))
  lock.version = version
  if (lock.packages?.['']) lock.packages[''].version = version
  fs.writeFileSync(lockPath, JSON.stringify(lock, null, 2) + '\n')
}
const today = new Date().toLocaleDateString('sv-SE') // YYYY-MM-DD theo giờ máy
const updated =
  cl.slice(0, start) +
  `${HEAD}\n\n_(chưa có thay đổi)_\n\n## [${version}] - ${today}\n\n${body}\n` +
  (next < 0 ? '' : cl.slice(next))
fs.writeFileSync(clPath, updated)

// 5. Commit + tag
sh('git add package.json package-lock.json CHANGELOG.md')
sh('git commit -q -F -', { input: `chore(release): v${version}\n` })
sh(`git tag -a v${version} -m "Fox.SứcKhỏe v${version}"`)
if (!deploy) {
  console.log(`\n✔ Đã phát hành v${version} (commit + tag). Bước tiếp theo: npm run deploy`)
  process.exit(0)
}
// 6. (ship) deploy — guard-deploy.mjs kiểm lại main sạch + tag
run('npm run deploy')
console.log(`\n✔ Đã phát hành và deploy v${version} → https://foxgo-suckhoe.web.app`)
