# Changelog — Fox.SứcKhỏe

Theo [Keep a Changelog](https://keepachangelog.com/vi/1.1.0/) và SemVer. Mã việc `FH-nnn` (docs/product/ROADMAP.md).

## [Chưa phát hành]

_(chưa có thay đổi)_

## [0.3.0] - 2026-12-16

### Thêm
- FH-013 Giọng đọc tiếng Việt khi tập Kegel: "Siết lại", "Thả lỏng", "Hít vào"… thay tiếng tít, báo khi xong hiệp; bật / tắt
  ở Cài đặt → Khi tập. File giọng nằm trong app, không gọi dịch vụ ngoài.

## [0.2.0] - 2026-12-14

### Thêm
- FH-003 Nghỉ mắt 20-20-20 (PRD-004): bài 30 giây / 2 phút (nhìn xa, chớp mắt, nhắm mắt, đảo mắt) phủ toàn màn; thẻ
  trong pha nghỉ của Tập trung và ô Nghỉ nhanh ở Hôm nay; nhắc giữa phiên tập trung mỗi 20 phút (tùy chọn); đếm số
  lần mỗi ngày.
- FH-011 Đánh giá ngày (PRD-005): thẻ "Hôm nay thế nào?" — 4 thanh kéo 5 nấc chữ (Tâm trạng, Năng lượng, Giấc ngủ,
  Căng thẳng), quy đổi điểm ngày 1–10 → 5 mức; mục cùng tên trong Nhật ký; trang báo cáo `#/danh-gia` (Đánh giá):
  điểm trung bình, so kỳ trước, xu hướng 7 / 30 / 90 ngày có trung bình trượt, từng tiêu chí, phân bố mức, xem dạng
  bảng. Tâm trạng Nhật ký tự tính từ điểm ngày khi chưa chọn tay. Firestore rules nhận `dayMood`, `dayEnergy`,
  `daySleep`, `dayStress` 1–10.
- FH-004 Uống nước (PRD-006, như FoxGo Work): nút giọt nước trên thanh trên + popup (thêm / bớt ly, lịch gợi ý, giờ
  từng ly, cài đặt); nhắc theo chu kỳ trong giờ thức, không nhắc khi đang tập trung, tạm tắt; trang Hôm nay có Nước hôm
  nay (hàng ly, Lịch sử), Nước 7 ngày qua, Uống nước đúng cách (khuyến nghị EFSA / NHS / WHO). Firestore rules nhận
  `waterAt` (≤ 30 mốc giờ).
- FH-012 Tìm kiếm toàn cục (PRD-007): Ctrl+K hoặc `/` — bài tập, động tác, buổi tập, trang, làm ngay (Bình tĩnh, Nghỉ
  mắt, Uống 1 ly…), ghi chú Nhật ký; mở thẳng bài / động tác / ngày.

### Đổi
- Trang rộng tới 1680px như Fox.TàiChính / FoxGo Mind, lề hai bên 16–56px.
- Hôm nay: thẻ "Hôm nay thế nào?" gộp ô Nghỉ nhanh (Bình tĩnh, Nghỉ mắt).
- Thanh trên: trang đang mở là vạch mảnh gradient dưới chữ thay nền viên thuốc.
- Tên tab trình duyệt / app cài đặt: "Sức khỏe" (bỏ "Fox.").

## [0.1.0] - 2026-12-14

### Thêm
- FH-001 Vận động (PRD-001): trang `#/van-dong` — 24 động tác có hình động tự vẽ (bụng, chân · mông, giãn cơ),
  4 buổi có sẵn (Cơ bụng 7 phút, Toàn thân 10 phút, Sáng dậy 5 phút, Giãn cơ văn phòng 5 phút) mức Dễ / Vừa, màn tập
  có giờ nghỉ báo động tác kế, tập lẻ từng động tác; mục tiêu phút vận động ở Hôm nay; Lịch sử thêm phút vận động.
  Điện thoại: thanh dưới thay Nhật ký bằng Vận động (Nhật ký vào menu tài khoản).
- FH-002 Giảm stress (PRD-002): nút **Bình tĩnh** một chạm (trái tim trên thanh trên, thẻ ở Hôm nay, phím B) —
  thở hộp 2 phút kèm câu trấn an; Meditation thêm chế độ **Thả lỏng**: thả lỏng cơ tiến dần (12 nhóm, hình người sáng
  đúng vùng), quét cơ thể 5 / 10 phút, 5-4-3-2-1; mức căng thẳng trước / sau (tùy chọn) hiện ở Lịch sử và trung bình
  theo bài. Firestore rules nhận `stressBefore` / `stressAfter` 1–5.
- Kegel: sơ đồ cơ sàn chậu chạy theo nhịp (Siết nâng lên, Thả hạ xuống) kèm chữ hướng dẫn.
- Trang "Thở & Thiền" đổi tên hiển thị thành **Meditation** (đường dẫn `#/tho` giữ nguyên).
- Màn hẹp nhất (≤ 400px): thanh dưới chỉ còn icon.

### Sửa
- Nút chuyển ứng dụng làm sập app khi bấm Esc đóng bảng (trả focus về nút không phải phần tử DOM).
- Thanh trên chồng chữ ở bề rộng 641–860px: từ 860px trở xuống dùng thanh dưới; 860–1080px chữ thanh trên gọn lại.
- FH-000 Khởi tạo Fox.SứcKhỏe (PRD-000): Hôm nay (mục tiêu, chuỗi ngày), Kegel (6 bài, phím tắt, lộ trình 8 tuần —
  nội dung artifact "Tập kiểm soát"), Thở & Thiền (thở hộp, 4-7-8, thở bụng, thiền hẹn giờ có chuông), Tập trung
  (Pomodoro chép FoxGo Mind), nhạc thư giãn (âm tự tạo + nhạc trên máy: nhiều file / thư mục, danh sách phát, nhớ thư
  mục trên Chrome/Edge), Nhật ký (ngủ, nước, cân nặng, tâm trạng), Lịch sử, Cài đặt (âm báo, rung, giao diện).
- Đăng nhập Google + Firestore (project `foxgo-suckhoe`), môi trường test `dev:test` (:5178) có dữ liệu mẫu.
