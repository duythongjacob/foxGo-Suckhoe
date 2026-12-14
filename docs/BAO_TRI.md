# Bảo trì — Fox.SứcKhỏe

## Cấu hình Firebase lần đầu (project `foxgo-suckhoe` anh tạo 14/12/2026, config đã ở `.env.firebase.local`)
1. Firebase Console, project `foxgo-suckhoe`: Authentication → Google → Enable; Firestore → Create database
   (`asia-southeast1`, production).
2. `app/.env.firebase.local` — chép `app/.env.firebase.example`, điền config web (Project settings → Your apps).
   File này không commit. Thiếu → nút Đăng nhập báo "Chưa cấu hình Firebase".
3. `cd app && npx firebase-tools login` (một lần trên máy) → `npm run deploy:rules`.

## Phát hành
1. Gộp nhánh tính năng vào `main` (`git merge --no-ff`), `npm run check` sạch, mục "Chưa phát hành" trong
   `app/CHANGELOG.md` có nội dung.
2. `npm run release -- <patch|minor|major|x.y.z>` → check + build → version, CHANGELOG, commit, tag `vX.Y.Z`.
3. `npm run deploy` → `guard-deploy.mjs` (main, cây sạch, HEAD có tag) → build → Hosting + Firestore rules.
   Lần đầu để anh nghiệm thu trước khi phát hành: `set FH_ALLOW_DEPLOY=1 && npm run deploy` (bỏ qua chốt chặn).
4. Hoàn tác: Firebase Console → Hosting → bản trước → Rollback.

## Danh sách app chung (nút chuyển ứng dụng)
Bản chép `app/src/shared/foxgo/` — sửa ở `../shared/foxgo-apps/` (gốc dự án) rồi `node tools/sync-foxgo-shared.mjs`,
commit bản chép. `npm run check:shared` báo lỗi nếu sửa tay.

## Linh vật & logo
Chấm đỏ hồng như FoxGo Mind / Muse (PRD-000 câu hỏi 3). Logo thanh trên và màn tải chỉ có chấm + chữ "SứcKhỏe"
(anh bỏ "Fox." 14/12/2026); tên app trong tab / manifest vẫn "Fox.SứcKhỏe". Trong app chấm vẽ bằng CSS
(`src/components/HealthDot.tsx` + mục "linh vật chấm" trong `src/styles/app.css`); ảnh tĩnh `app/public/dot/dot-health.svg`
(= `app/public/icon.svg`, `favicon.svg`) cho icon cài app. Màn tải trong `index.html` vẽ chấm bằng CSS riêng — đổi màu
thì sửa cả ba chỗ.

## Thêm / sửa bài tập
Bài là dữ liệu trong `src/lib/exercises.ts` (danh sách pha × số lần) — thêm bài không cần sửa máy nhịp. Nội dung Kegel
giữ nguyên artifact "Tập kiểm soát" của anh: sửa chữ thì sửa ở đó, không viết thêm lời khuyên y khoa.
Thêm `kind` mới (VD giãn cơ v0.2) → sửa `SessionKind` (`lib/types.ts`), `firestore.rules`, `totalsByDay`.

## Hạn mức Firestore (gói Spark)
Mỗi phiên tập = 1 lượt ghi, nhật ký = 1 lượt mỗi lần lưu → vài chục lượt/ngày (hạn mức 20.000). Đọc: phiên + nhật ký
90 ngày mỗi lần mở app (`HISTORY_DAYS` trong `src/data/source.ts`).
