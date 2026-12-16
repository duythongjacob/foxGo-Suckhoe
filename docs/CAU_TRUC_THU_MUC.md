# Cấu trúc thư mục — Fox.SứcKhỏe

`npm run check:tree` (trong `npm run check`) kiểm tra bảng dưới khớp thư mục thật: thêm/đổi/xóa thư mục → sửa cây + bảng
cùng commit. ⚙️ = sinh tự động, không commit.

```
FoxGo_Health/
  docs/                 tài liệu app
    features/           mỗi tính năng một file
    product/            ROADMAP + PRD
      prd/
  app/                  mã nguồn web
    public/             file tĩnh: favicon, icon, manifest, service worker
      dot/              linh vật chấm (ảnh tĩnh cho icon cài app)
    scripts/            lệnh Node: check-tree, guard-deploy, release; gen-voice.py (tạo giọng đọc)
    src/
      assets/voice/     câu đọc tiếng Việt (mp3 tạo sẵn)
      app/              gốc, khung, provider, máy nhịp, nhạc thư giãn, đồng hồ tập trung
      components/       thành phần dùng ≥ 2 nơi
      data/             mọi lệnh gọi mạng (Firebase) + nguồn dữ liệu giả
      features/         mỗi trang một thư mục
        home/  kegel/  breath/  move/  calm/  eyes/  focus/  journal/  report/  history/
      lib/              hàm thuần + test
      shared/foxgo/     BẢN CHÉP danh sách app + nút chuyển ứng dụng (FD-017)
      styles/           CSS token + bố cục
```

| Thư mục | Chức năng | Ghi chú |
|---|---|---|
| `docs/` | Tài liệu app: LUONG_CODE, BAO_TRI, PHONG_CACH, file này | |
| `docs/features/` | Tài liệu từng tính năng + mục lục README | viết cùng commit với code |
| `docs/product/` | ROADMAP của app | |
| `docs/product/prd/` | PRD (000 khởi tạo…) | |
| `app/` | Dự án Vite: package.json, cấu hình, firebase.json, firestore.rules, CHANGELOG | |
| `app/public/` | favicon chấm đỏ hồng, icon.svg, manifest.webmanifest, sw.js | phục vụ nguyên văn |
| `app/public/dot/` | `dot-health.svg` — chấm có quầng sáng | đổi màu từ `dot-muse.svg`; trong app vẽ bằng CSS — `components/HealthDot.tsx` |
| `app/scripts/` | check-tree.mjs, guard-deploy.mjs, release.mjs, gen-voice.py | gen-voice chỉ chạy khi sửa câu đọc |
| `app/src/` | main.tsx, env.d.ts | |
| `app/src/assets/` | File được Vite đóng gói | |
| `app/src/assets/voice/` | Câu đọc tiếng Việt của Kegel (mp3) | sinh bằng `scripts/gen-voice.py`, có commit |
| `app/src/app/` | Root, TopBar, UserProvider, SettingsProvider/Drawer, useRhythm (máy nhịp), ambient + AmbientButton (nhạc), chime (âm báo), voice (giọng đọc), focusStore + FocusTimer + FocusClock | |
| `app/src/components/` | HealthDot, EmptyState, PageHeader, RhythmStage, WeekBars, MedicalNote, MotionRoot + motionPresets | |
| `app/src/data/` | firebaseSource.ts, demoSource.ts, source.ts, index.ts | chỉ nơi này gọi mạng |
| `app/src/features/` | Các trang | |
| `app/src/features/home/` | Hôm nay `#/` | |
| `app/src/features/kegel/` | Kegel `#/kegel` | nội dung từ artifact "Tập kiểm soát" |
| `app/src/features/breath/` | Meditation `#/tho` | chế độ Thả lỏng (PRD-002) ở `RelaxTrainer.tsx`, dữ liệu `lib/relax.ts` |
| `app/src/features/calm/` | Màn "Bình tĩnh" phủ toàn màn hình (PRD-002) | mở bằng `app/calmStore.ts` |
| `app/src/features/eyes/` | Màn "Nghỉ mắt 20-20-20" phủ toàn màn hình (PRD-004) | mở bằng `app/eyesStore.ts`, dữ liệu `lib/eyes.ts` |
| `app/src/features/move/` | Vận động `#/van-dong` (PRD-001) | trang + màn tập buổi; dữ liệu ở `lib/moves.ts`, `lib/routines.ts` |
| `app/src/features/focus/` | Tập trung `#/tap-trung` | chép FoxGo Mind FM-030 |
| `app/src/features/journal/` | Nhật ký `#/nhat-ky` | |
| `app/src/features/report/` | Báo cáo đánh giá ngày `#/danh-gia` (PRD-005) | dữ liệu `lib/dayRating.ts` |
| `app/src/features/history/` | Lịch sử `#/lich-su` | |
| `app/src/lib/` | types, dates, rhythm, exercises, sessions, journal, ambient, focus, route, settings, theme… + test | không import React/antd |
| `app/src/shared/` | Chứa bản chép dùng chung | |
| `app/src/shared/foxgo/` | foxApps.ts, AppSwitcher.tsx… | sửa ở `../shared/foxgo-apps/` rồi sync |
| `app/src/styles/` | global.css (token), app.css (bố cục) | |
