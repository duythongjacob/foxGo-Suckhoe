#!/usr/bin/env node
/**
 * Chặn deploy sai (chép ý tưởng từ Fox.TàiChính): chỉ deploy khi đang ở nhánh main, cây làm việc sạch và HEAD có tag vX.Y.Z.
 * Chạy tự động trước `npm run deploy`. Bỏ qua tạm thời (VD lần deploy đầu để anh nghiệm thu): FH_ALLOW_DEPLOY=1.
 */
import { execSync } from 'node:child_process'

const sh = (c) => execSync(c, { encoding: 'utf8' }).trim()
if (process.env.FH_ALLOW_DEPLOY === '1') {
  console.log('! Bỏ qua kiểm tra deploy (FH_ALLOW_DEPLOY=1)')
  process.exit(0)
}
const errors = []
const branch = sh('git rev-parse --abbrev-ref HEAD')
if (branch !== 'main') errors.push(`đang ở nhánh "${branch}", phải là main`)
if (sh('git status --porcelain')) errors.push('còn thay đổi chưa commit')
let tag = ''
try {
  tag = sh('git describe --exact-match --tags HEAD')
} catch {
  errors.push('HEAD chưa có tag phiên bản (vX.Y.Z)')
}
if (errors.length) {
  console.error('✗ Không deploy:\n  - ' + errors.join('\n  - '))
  process.exit(1)
}
console.log(`✓ Deploy ${tag} từ main`)
