# PRD-006: Uống nước — nút giọt nước, nhắc theo chu kỳ, lịch gợi ý (như FoxGo Work)

| | |
|---|---|
| Mã | FH-004 (phần uống nước; "nhắc đứng dậy" để sau) |
| Trạng thái | **Anh yêu cầu 14/12/2026** ("thêm chức năng uống nước như bên FoxCông việc") — làm theo FoxGo Work FW-021, chờ nghiệm thu, nhánh `feature/FH-004-uong-nuoc` |
| Người duyệt | Anh (Product Owner) |
| Ngày | 2026-12-14 |

## 1. Vấn đề
Nhật ký có ô "số ly nước" nhưng phải mở Nhật ký, bấm +, bấm Lưu; không có gì nhắc uống. FoxGo Work đã có nút giọt
nước + nhắc, anh muốn giống vậy ở Fox.SứcKhỏe.

## 2. Phạm vi
1. **Nút giọt nước** trên thanh trên (mọi trang): vòng tiến độ % mục tiêu + "3/8" (điện thoại: chỉ giọt nước).
2. **Popup**: số ly + ml / mục tiêu, "−" (bấm nhầm) / "+ 1 ly" (lưu ngay), hàng ly, câu theo lịch gợi ý ("Ly tiếp
   theo khoảng 13:05" / "Đang chậm N ly — uống từng ngụm" / "Đủ mục tiêu"), giờ các ly hôm nay, nhắc (bật / tắt,
   lúc nhắc tới, tạm tắt 1 giờ / 2 giờ / hết hôm nay), cài đặt (mục tiêu ly, ml / ly, chu kỳ, giờ thức, thông báo hệ
   điều hành, âm báo), link Nhật ký.
3. **Nhắc** góc dưới phải: "Để sau 10 phút" · "Đã uống 1 ly"; tab ẩn + đã cho phép → thông báo hệ điều hành.
   Chỉ trong giờ thức, **không nhắc khi đang tập trung**, đã đủ mục tiêu thì thôi.
4. **Dữ liệu dùng chung Nhật ký**: số ly = `waterCups` (Nhật ký, biểu đồ nước sẵn có tự cập nhật).

Khác FoxGo Work: giờ thức 07:00–21:00 mọi ngày (Work: giờ làm T2–T6); lịch gợi ý chừa 1 giờ trước giờ ngủ; số ly nằm
trong Nhật ký (Work: collection `wellness` riêng); không có giãn cơ / bài thở trong popup (app đã có trang riêng).

**Ngoài phạm vi:** nhắc đứng dậy (FH-004 phần còn lại), nhắc khi đã đóng app (cần push + Cloud Functions), mục tiêu
theo cân nặng.

## 3. Mặc định (đổi trong popup › bánh răng)
Bật nhắc · mỗi 60 phút · 8 ly × 250 ml (≈ 2 lít) · giờ thức 07:00–21:00 · âm báo bật · thông báo hệ điều hành tắt.

## 4. Dữ liệu
```
users/{uid}/journal/{yyyy-mm-dd}
  waterCups   (sẵn có) 0..30
  waterAt?    number[] ≤ 30   ← mới: giờ từng ly bấm nút (ms), rules kiểm list ≤ 30
localStorage  fh.water.settings (cài đặt, theo máy) · fh.water.remind (mốc nhắc, tạm tắt — nhiều tab không nhắc trùng)
```
Cần đăng nhập để lưu (như Nhật ký). **Deploy rules trước app.**

## 5. Tiêu chí nghiệm thu
- [ ] Bấm "+ 1 ly" → nút trên thanh đổi "n/8", Nhật ký cùng ngày thấy cùng số; "−" bớt ly vừa bấm.
- [ ] Tới chu kỳ trong giờ thức → nhắc; đang chạy pha tập trung → không; đủ mục tiêu → không; "Để sau 10 phút" đúng.
- [ ] Tạm tắt 1 giờ → nhãn "tạm tắt tới HH:mm", "Bật lại ngay".
- [ ] Sáng / tối, 375px (nút chỉ giọt nước); `npm run check` sạch (test `water.ts`).

## 6. Rủi ro & bảo mật
- Không dịch vụ ngoài; Notification API chạy trong máy. Dữ liệu chỉ là số ly + giờ.
- Không phải chỉ định y tế: ghi rõ bệnh tim / thận hoặc được dặn hạn chế nước → theo bác sĩ.
