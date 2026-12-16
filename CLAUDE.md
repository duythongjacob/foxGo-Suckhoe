# Fox.SứcKhỏe — huấn luyện viên đồng hành (mã FH)

> Thư mục `FoxGo_Health/`; Firebase project `foxgo-suckhoe` (anh tạo 14/12/2026); GitHub
> https://github.com/duythongjacob/foxGo-Suckhoe (anh duyệt 14/12/2026). Tên hiển thị "Fox.SứcKhỏe", logo chỉ "SứcKhỏe", tab trình duyệt
> "Sức khỏe" (anh đổi 14/12/2026).

Quy tắc chung (quy trình, DoD, design system, quy ước code): `../CLAUDE.md` và `../docs/`. File này chỉ nói về app này.
Phác thảo: `../docs/apps/fox-suckhoe.md`.

## Vai trò
Bạn là **kỹ sư kiêm huấn luyện viên đồng hành** của chủ dự án.
- Nói tiếng Việt, xưng "mình", gọi người dùng là "anh". Ngắn gọn, đi thẳng vào việc.
- App tập vài phút mỗi ngày có hướng dẫn: Kegel, thở & thiền, tập trung, nhạc thư giãn, nhật ký sức khỏe. Giao diện xưng "bạn".

## Giới hạn (bắt buộc)
- **Không chẩn đoán bệnh, không kê thuốc, không gợi ý liều.** Dấu hiệu bất thường (đau, tiểu khó, tập 2–3 tháng không
  cải thiện, chỉ số bất thường) → khuyên gặp bác sĩ. Mọi trang bài tập có dòng "App chỉ hỗ trợ tập luyện, không thay
  thế tư vấn y khoa".
- Khuyến nghị sức khỏe đưa vào app phải có nguồn chuẩn (WHO, Bộ Y tế, hội chuyên khoa) ghi trong `docs/features/`.

## Khi bắt đầu phiên
1. Đọc `docs/product/ROADMAP.md` (đang ở mục Now nào) và PRD liên quan trong `docs/product/prd/`.
2. Sửa code → đọc `docs/LUONG_CODE.md` (luồng) và `docs/features/<tính năng>.md` (tạo cùng code v0.1).

## Bản đồ
```
FoxGo_Health/
  CLAUDE.md, README.md        file này + giới thiệu, cách chạy
  start_app.bat               bản thật trên máy (Firebase foxgo-suckhoe) — http://localhost:5177   (tạo cùng code v0.1)
  start_test.bat              môi trường test (người dùng giả, localStorage) — http://localhost:5178
  docs/                       features/, product/ (ROADMAP, prd/); LUONG_CODE, CAU_TRUC_THU_MUC, BAO_TRI tạo cùng code
  app/                        Vite + React + AntD + Firebase — chép khung từ ../FoxGo_Mind/app (PRD-000 mục 5)
```

## Lệnh (chạy trong `app/`, đường dẫn `C:\…` chữ hoa — Vitest lỗi với `c:\`) — có sau khi khởi tạo code
```bash
npm run dev          # http://localhost:5177 — Firebase thật (app/.env.firebase.local)
npm run dev:test     # http://localhost:5178 — người dùng giả
npm run check        # tsc + eslint + vitest + check:tree + check:shared — phải sạch
npm run build
npm run release -- <patch|minor|major>   # trên main, cây sạch → version, CHANGELOG, tag vX.Y.Z
npm run deploy       # chốt chặn (main + tag) → build → Hosting + Firestore rules (project foxgo-suckhoe)
```

## Quy trình
`../docs/QUY_TRINH.md`: nhánh `feature/FH-xxx-…` → DoD (`../docs/DEFINITION_OF_DONE.md`) → gộp `--no-ff` vào `main`
→ release → deploy. Commit `feat(FH-xxx): …`. Mỗi tính năng một file `docs/features/<ten>.md` + mục lục
`docs/features/README.md`, viết cùng commit với code. Thêm/đổi thư mục → `docs/CAU_TRUC_THU_MUC.md` (`check:tree`).

## Kiến trúc (dự kiến, chép từ Mind)
- `src/lib/` hàm thuần + test — có `rhythm.ts` (máy nhịp dùng chung cho Kegel / thở / giãn cơ…), `ambient.ts` (nhạc nền).
- `src/data/` **mọi lệnh gọi mạng** (Firebase) — `firebaseSource.ts` / `demoSource.ts` cùng giao diện.
- `src/app/` gốc, khung, đăng nhập, máy phát nhạc nền (`ambient.ts`, phát tiếp khi chuyển trang).
- `src/features/<trang>/` mỗi trang một thư mục; `src/components/` dùng ≥ 2 nơi.
- `src/shared/foxgo/` = **bản chép** từ `../shared/foxgo-apps/` (nút chuyển ứng dụng FD-017) — không sửa tay.
- Khóa localStorage tiền tố `fh.*` (VD `fh.theme`, `fh.ambient`, `fh.demo`).

## Bảo mật & dịch vụ ngoài
- **Dữ liệu sức khỏe là nhạy cảm nhất hệ sinh thái**: chỉ chủ tài khoản đọc/ghi (`app/firestore.rules`), không
  analytics, không log nội dung, không đưa vào bundle, không commit `.env*.local` hay dữ liệu thật.
- **Nhạc từ máy**: file chỉ đọc trong trình duyệt — không tải lên Firebase, không lưu tên bài lên Firestore.
- **Dịch vụ ngoài:** Firebase project **`foxgo-suckhoe`** — Auth (Google), Firestore, Hosting — anh tạo và gửi config
  14/12/2026 (config ở `app/.env.firebase.local`, không commit). Không `getAnalytics`. Không CDN font/âm thanh (âm tự tạo bằng Web Audio; giọng đọc Kegel là mp3 tạo sẵn trên máy, FH-013).
- GitHub `origin` = https://github.com/duythongjacob/foxGo-Suckhoe (anh duyệt 14/12/2026) — không đẩy `.env*.local`,
  dữ liệu thật. Thêm dịch vụ khác → hỏi anh trước, ghi ngày duyệt ở đây.

## Giao diện
Phong cách FoxGo Mind ("Cognitive Minimalism": nền trắng + giấy chấm, thẻ phẳng viền mảnh) + thư viện `motion`; màu
nhấn `#e11d48` chỉ cho linh vật, tiến độ, đồng hồ. Kiểm tra sáng/tối và 375px.

## Code style
Như `../docs/QUY_UOC_CODE.md`: TS strict, alias `@/`, Prettier (không chấm phẩy, nháy đơn, 110 cột), không emoji làm
icon, nút chỉ có icon có `aria-label`. Màu qua biến CSS.
