# PRD-007: Tìm kiếm toàn cục Ctrl+K

| | |
|---|---|
| Mã | FH-012 |
| Trạng thái | **Anh yêu cầu 14/12/2026** ("bạn thiếu chức năng tìm kiếm") — làm theo bảng lệnh Ctrl+K của FoxGo Work (FW-038), chờ nghiệm thu, nhánh `feature/FH-004-uong-nuoc` (làm nối tiếp) |
| Người duyệt | Anh (Product Owner) |
| Ngày | 2026-12-14 |

## 1. Vấn đề
App có ~40 bài (6 Kegel, 3 bài thở, thiền, 4 bài thả lỏng, 24 động tác, 4 buổi tập) rải ở 4 trang và nhật ký 90 ngày,
nhưng không có ô tìm — muốn tập "plank" hay xem lại ngày ghi "đau lưng" phải tự lục.

## 2. Phạm vi
1. **Mở**: Ctrl+K / ⌘K ở mọi trang, phím `/` (khi không đang gõ chữ), nút kính lúp trên thanh trên.
2. **Chưa gõ**: "Làm ngay" (Bình tĩnh 2 phút, Nghỉ mắt 30 giây / 2 phút, Uống 1 ly nước, Bắt đầu tập trung, Chấm hôm
   nay) + các trang.
3. **Gõ** (không dấu, mọi từ phải khớp): Làm ngay · Trang · Kegel · Thở & thiền · Thả lỏng · Động tác · Buổi tập ·
   Nhật ký (chữ ghi chú). Tối đa 5 kết quả mỗi nhóm; tên bắt đầu bằng từ gõ đứng trước.
4. **Mở thẳng**: bài Kegel / thở / thả lỏng được chọn sẵn (`#/kegel?bai=…`, `#/tho?bai=…`); động tác / buổi tập →
   trang Vận động cuộn tới thẻ và nháy viền (`#/van-dong?dong=…`, `?buoi=…`); ghi chú → Nhật ký mở đúng ngày
   (`#/nhat-ky?ngay=…`). Đang tập dở thì không đổi bài.
5. Bàn phím: ↑ ↓ chọn, Enter mở, Esc đóng.

**Ngoài phạm vi:** tìm trong Lịch sử phiên, tìm theo số (VD "> 7 điểm"), lệnh đổi cài đặt (sáng / tối…).

## 3. Dữ liệu & bảo mật
Không lưu gì mới. Ghi chú Nhật ký chỉ tìm trong dữ liệu đã tải trên máy (90 ngày), không gửi đi đâu. Hộp tìm nạp lười
lần đầu mở (không làm nặng lần tải trang).

## 4. Tiêu chí nghiệm thu
- [ ] Ctrl+K và `/` mở ở mọi trang; `/` khi đang gõ ô chữ không mở.
- [ ] "tho hop" → Thở hộp; Enter → Meditation với Thở hộp được chọn.
- [ ] "plank" → Vận động cuộn tới thẻ Plank; "nuoc" → dòng đầu "Uống 1 ly nước", Enter → +1 ly.
- [ ] Từ trong ghi chú Nhật ký → mở đúng ngày.
- [ ] Sáng / tối, 375px (ẩn chữ mờ bên phải); `npm run check` sạch (test `search.ts`).
