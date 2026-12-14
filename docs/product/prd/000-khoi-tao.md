# PRD-000: Khởi tạo Fox.SứcKhỏe (v0.1)

| | |
|---|---|
| Mã | FH-000 (mã app `FH`, xem `../../../../docs/MA_APP.md`) |
| Trạng thái | **Đã duyệt 14/12/2026** (mặc định các câu hỏi mở) — đang làm |
| Người duyệt | Anh (Product Owner) |
| Ngày | 2026-12-14 |

## 1. Vấn đề
Muốn tập vài phút mỗi ngày cho cơ thể và đầu óc (Kegel, thở, thiền, tập trung) nhưng mỗi thứ một app, nhiều app quảng
cáo / thu phí, dữ liệu sức khỏe nằm ở nơi không tin được. Bản Kegel thử nghiệm (artifact "Tập kiểm soát") chạy tốt nhưng
chỉ lưu trên một trình duyệt. Cần **một app riêng tư**, có đồng hồ dẫn nhịp, chuỗi ngày, đồng bộ điện thoại ↔ máy tính,
cùng gia đình FoxGo.

## 2. Mục tiêu & chỉ số thành công
- Từ trang chủ bắt đầu một hiệp Kegel / bài thở trong ≤ 2 chạm.
- Tập trên điện thoại → mở máy tính (cùng tài khoản) thấy đúng số hiệp hôm nay và chuỗi ngày.
- Anh tập đều ≥ 3 tuần bằng app (điều kiện lên 1.0).

## 3. Phạm vi
**Trong phạm vi (v0.1):**
1. **Hôm nay** `#/` — vòng mục tiêu từng loại bài (Kegel 3 hiệp, thở/thiền N phút, tập trung N phút), chuỗi ngày, nút vào nhanh.
2. **Kegel** `#/kegel` — chuyển **giữ nguyên nội dung** artifact "Tập kiểm soát": 6 bài (Cơ bản 3/3s ×10, Trung bình
   5/5s ×10, Nâng cao 10/10s ×10, Nhanh 1/1s ×20, Thả lỏng 5/5s ×8, Thở 4/6s ×8), đồng hồ siết/thả + vòng tiến độ +
   quả cầu, âm báo + rung, mục tiêu 3 hiệp/ngày, biểu đồ 7 ngày, lộ trình 8 tuần, kỹ thuật kiểm soát, tập đúng cách,
   khi nào gặp bác sĩ, phím tắt (Space, R, M, 1–6, ←→, ?).
3. **Thở & Thiền** `#/tho` — thở có nhịp: hộp 4-4-4-4, 4-7-8, thở bụng 4/6 (quả cầu phồng/xẹp); hẹn giờ thiền
   5/10/15/20 phút, chuông đầu – cuối, tùy chọn chuông giữa chừng.
4. **Tập trung** `#/tap-trung` — chép Pomodoro "Tập trung & nghỉ" của FoxGo Mind (FM-030): 3 pha, gợi ý nghỉ, giới hạn
   lành mạnh mỗi ngày.
5. **Nhạc thư giãn** — nút loa trên thanh trên, phát tiếp khi chuyển trang; chép "Nhạc nền" của Mind (mưa, sóng, nhiễu
   nâu, hợp âm ngân — âm tự tạo), âm lượng, hẹn giờ tắt. **Nhạc từ máy:** chọn nhiều file hoặc cả thư mục → danh sách
   phát (lần lượt / ngẫu nhiên / lặp một bài, trước – sau); nhớ thư mục trên Chrome/Edge máy tính (File System Access
   API); Media Session (màn khóa, phím media). Chuông thiền tự giảm nhạc khi kêu.
6. **Nhật ký** `#/nhat-ky` — mỗi ngày: giờ ngủ – dậy, số ly nước, cân nặng, tâm trạng 1–5, ghi chú; biểu đồ 7/30 ngày.
7. **Lịch sử** — số phiên / phút theo ngày từng loại bài; chuỗi ngày = ngày đạt mục tiêu Kegel *hoặc* ≥ 1 bài bất kỳ (xem câu hỏi 4).
8. **Chung:** đăng nhập Google (chưa đăng nhập vẫn tập, lưu trên máy, đăng nhập thì đẩy lên); cài đặt mục tiêu, âm báo,
   rung; sáng/tối; 375px; PWA; nút chuyển ứng dụng FoxGo (FD-017); môi trường test `dev:test` (5178, người dùng giả).

**Ngoài phạm vi (không làm lần này):** giãn cơ, nút Bình tĩnh, nghỉ mắt, nhắc nhở (v0.2); chế độ trước khi ngủ, thử
thách, quét cơ thể, xuất CSV (v0.3); thiền có giọng đọc; Google Fit / Apple Health; mọi chẩn đoán / khuyến nghị thuốc.

## 4. User stories
- Là người tập Kegel, tôi muốn bấm một nút và được đồng hồ dẫn siết/thả để không phải tự đếm.
- Là người hay căng thẳng, tôi muốn mở bài thở 4-7-8 kèm tiếng mưa để bình tĩnh lại trong 2 phút.
- Là người thiền, tôi muốn hẹn giờ 10 phút với chuông đầu – cuối trên nền nhạc của chính tôi.
- Là người dùng 2 máy, tôi muốn tập trên điện thoại mà máy tính vẫn thấy chuỗi ngày đúng.
- Là người theo dõi sức khỏe, tôi muốn ghi giờ ngủ, nước, tâm trạng trong ≤ 30 giây mỗi tối.

## 5. Yêu cầu chi tiết & thiết kế
**Khởi tạo code:** dự định chép `../FoxGo_Mind/app`; khi làm (14/12/2026) đổi sang chép khung **FoxGo Muse**
(`../FoxGo_Muse/app` — Muse vốn là khung Mind đã rút gọn, cùng phong cách) vì Mind 1,7 MB mã nguồn, AppShell gắn chặt
tính năng riêng; phần **Tập trung**, **nhạc nền**, **âm báo** chép thẳng từ Mind. Bỏ code podcast của Muse; đổi tên gói
`foxgo-health`, cổng 5177/5178, tiền tố khóa `fh.*`, màu nhấn `#e11d48`, favicon chấm đỏ; giữ đăng nhập, cài đặt,
`shared/foxgo/`, `motion`, scripts release/deploy. CHANGELOG mới bắt đầu từ 0.1.0.
Logo chỉ có chấm + "SứcKhỏe" (anh bỏ "Fox." 14/12/2026).

**Máy nhịp dùng chung** (`src/lib/rhythm.ts`, hàm thuần + test): đầu vào danh sách pha `{ nhãn, giây, kiểu }` × số lần
→ trạng thái theo thời gian (pha hiện tại, giây còn lại, lần thứ mấy, % tiến độ). Kegel, bài thở và các bài v0.2 chỉ
là dữ liệu cấu hình. Đếm theo `performance.now()` (không cộng dồn `setInterval`) để không trôi khi tab chạy nền.

**Firestore** (chỉ chủ tài khoản đọc/ghi — `firestore.rules`, kiểm tra kiểu + giới hạn):
```
users/{uid}/sessions/{id}         { kind: 'kegel'|'breath'|'meditate'|'focus', exercise, startedAt, durationSec, reps?, done }
users/{uid}/journal/{yyyy-mm-dd}  { sleepFrom?, sleepTo?, waterCups?, weightKg?, mood?, note?, updatedAt }
users/{uid}/settings/main         { goals: { kegelSets, calmMin, focusMin }, updatedAt }   // calm = thở + thiền
```
Ghi một lần khi xong / dừng một phiên (phiên < 30 giây không lưu). App đọc phiên 90 ngày gần nhất.
**Trên máy (localStorage):** `fh.theme`, `fh.settings` (giao diện + âm báo + rung), `fh.ambient`, `fh.focus.*`, `fh.pending` (phiên tập khi chưa đăng nhập), `fh.demo` (test).
Thư mục nhạc nhớ trong IndexedDB (chỉ *handle* thư mục, không chép file).

## 6. Tiêu chí nghiệm thu
- [ ] Kegel: chọn "Cơ bản", bấm Bắt đầu → đồng hồ siết 3s / thả 3s đủ 10 lần, có âm báo; xong → "1/3 hiệp hôm nay".
- [ ] Phím tắt Kegel hoạt động như artifact (Space, R, M, 1–6, ←→, ?, Esc).
- [ ] Thở 4-7-8 chạy đúng nhịp (hít 4 – giữ 7 – thở ra 8); thiền 10 phút kêu chuông đầu và cuối.
- [ ] Bật tiếng mưa, chuyển sang trang Kegel → nhạc vẫn phát; hẹn giờ 15 phút → tự tắt.
- [ ] Chọn một thư mục nhạc trên máy → danh sách bài; phát ngẫu nhiên, bài kế hoạt động; mở lại app trên Chrome → nhớ thư
      mục (sau khi cho phép). Mở tab Network: không có yêu cầu tải file nhạc lên đâu.
- [ ] Tập trên điện thoại, mở máy tính cùng tài khoản → số hiệp hôm nay và chuỗi ngày giống nhau.
- [ ] Chưa đăng nhập: tập được, đăng nhập xong phiên tập được đẩy lên.
- [ ] Nhật ký: ghi giờ ngủ, nước, tâm trạng → biểu đồ 7 ngày cập nhật.
- [ ] Kegel có mục "Khi nào nên gặp bác sĩ"; Thở & Thiền, Nhật ký có dòng lưu ý an toàn riêng (dòng chung
      "không thay thế tư vấn y khoa" anh bỏ 14/12/2026).
- [ ] 375px không tràn ngang; sáng/tối đều đọc rõ; tài khoản khác không đọc được dữ liệu (rules).
- [ ] `npm run check` sạch.

## 7. Rủi ro & bảo mật
- **Dữ liệu sức khỏe nhạy cảm** (Kegel, cân nặng, tâm trạng): rules khóa theo `uid`, không analytics, không log nội dung,
  không đưa vào bundle; repo chỉ trên máy. Config web Firebase để `app/.env.firebase.local`, không commit.
- Nhạc trên máy: chỉ đọc qua `File` / object URL trong trình duyệt; File System Access API chỉ có trên Chrome/Edge máy
  tính — nơi khác chọn lại file mỗi lần (ghi rõ trên giao diện).
- Trình duyệt chặn tự phát âm thanh → âm báo / nhạc chỉ bắt đầu sau lần bấm đầu tiên. Điện thoại khóa màn hình có thể
  dừng đồng hồ → dùng Wake Lock API khi đang tập (nếu có), báo rõ nếu không giữ được.
- Chép từ Mind có thể sót code/khóa `fm.*` → `check:tree` + tìm `fm.` trước khi commit.
- Gói Spark: vài chục lượt ghi/ngày — rất xa hạn mức.

## 8. Kế hoạch release
v0.1.0 trên nhánh `feature/FH-000-khoi-tao` → thử trên môi trường test (5178) rồi bản thật (5177) → gộp `main` → deploy
lần đầu để anh nghiệm thu trên điện thoại. Hoàn tác: Firebase Hosting Rollback. Sau đó đăng ký vào hệ sinh thái
(`shared/foxgo-apps/foxApps.ts`, `check:shared`, sync, `apps.ts` của Manager, `MA_APP.md`).
Trước khi chạy bản thật anh cần: tạo project `foxgo-suckhoe`, bật Google trong Authentication, tạo Firestore (vùng
`asia-southeast1`), dán config web cho mình.

## Câu hỏi mở (mặc định nếu anh không đổi)
1. Firebase project `foxgo-suckhoe` — anh tạo và dán config? *(bắt buộc trước khi chạy bản thật; code v0.1 vẫn làm được
   trên môi trường test)*
2. Tên hiển thị — *mặc định "Fox.SứcKhỏe"*; hay "FoxGo Health" / "Fox. Health" như Muse?
3. Linh vật — *mặc định chấm màu đỏ như Mind/Muse* (phong cách Mind); hay cáo bác sĩ `fox-suckhoe.svg`?
4. Chuỗi ngày tính theo — *mặc định: ngày có ≥ 1 bài bất kỳ hoàn thành*; hay chỉ khi đạt 3 hiệp Kegel như artifact?
5. Nhật ký giữ trong v0.1 (anh đã chọn) — hay dời v0.2 để v0.1 ra sớm hơn?
