# PRD-005: Đánh giá ngày — 4 tiêu chí 1–10, quy đổi 5 mức, báo cáo xu hướng

| | |
|---|---|
| Mã | FH-011 (phần "đánh giá hôm nay" + "thống kê" tách từ PRD-003; chấm nhanh nhiều lần / ngày vẫn ở FH-010) |
| Trạng thái | **Đã duyệt 14/12/2026** — anh chọn qua 4 câu hỏi (thang 1–10 → 5 mức, nhiều tiêu chí, báo cáo xu hướng 7/30/90, chấm nhanh để sau) — đang làm, nhánh `feature/FH-011-danh-gia-ngay` |
| Người duyệt | Anh (Product Owner) |
| Ngày | 2026-12-14 |

## 1. Vấn đề
Anh muốn (14/12/2026) "thêm trường đánh giá hôm nay thế nào theo thang điểm rồi quy đổi, có báo cáo để thống kê chuyên
nghiệp". Nhật ký chỉ có tâm trạng 1–5, không tách được "mệt vì ngủ kém" với "buồn", không có báo cáo xu hướng.

## 2. Mục tiêu & chỉ số thành công
- Chấm xong một ngày trong **~15 giây** (4 chạm), từ Hôm nay hoặc Nhật ký.
- Điểm ngày + mức quy đổi hiện ngay khi chấm.
- Trang báo cáo trả lời được: điểm kỳ này bao nhiêu, hơn hay kém kỳ trước, tiêu chí nào kéo xuống.

## 3. Phạm vi
1. **Chấm 4 tiêu chí 1–10**: Tâm trạng (1 Rất buồn – 10 Rất vui) · Năng lượng (Kiệt sức – Tràn đầy) · Giấc ngủ (chất
   lượng: Rất tệ – Rất ngon) · Căng thẳng (Thư thái – Rất căng, **thang đảo**). Bấm lại số đang chọn = bỏ chấm.
   *Đổi 14/12/2026 (anh chốt):* chấm bằng thanh kéo 5 nấc chữ / tiêu chí, quy đổi 2/4/6/8/10; vẫn lưu 1–10.
2. **Điểm ngày** = trung bình các tiêu chí đã chấm (căng thẳng quy về 11 − điểm), 1 số lẻ. **Quy đổi 5 mức** (làm tròn
   điểm trước): 1–2 Rất tệ · 3–4 Chưa tốt · 5–6 Bình thường · 7–8 Tốt · 9–10 Rất tốt.
3. **Lối chấm**: thẻ "Hôm nay thế nào?" ở Hôm nay (mỗi chạm lưu ngay) + mục trong Nhật ký (lưu cùng nút Lưu, chấm
   được ngày cũ).
4. **Nhật ký — tâm trạng 1–5**: chưa chọn tay → hiện mức quy đổi (viền đứt, "tự tính từ điểm ngày"); chọn tay luôn thắng.
   Biểu đồ tâm trạng Nhật ký dùng số này.
5. **Báo cáo `#/danh-gia`** (thanh trên máy tính; điện thoại: menu tài khoản + link trong thẻ Hôm nay), chọn 7 / 30 / 90 ngày:
   - 4 ô số: điểm trung bình + mức · so với kỳ trước cùng độ dài · số ngày đã chấm / tổng · cao nhất · thấp nhất.
   - Xu hướng: chấm từng ngày + đường trung bình trượt 7 ngày (cần ≥ 3 ngày có chấm trong cửa sổ); rê / chạm xem số.
   - Từng tiêu chí: trung bình, chênh kỳ trước, biểu đồ nhỏ.
   - Phân bố 5 mức (số ngày, %); bảng số từng ngày (xem dạng bảng).

**Ngoài phạm vi:** chấm nhiều lần / ngày, lý do, gợi ý Bình tĩnh khi buồn, theo giờ (FH-010); theo thứ, lịch nhiệt,
đặt cạnh việc tập (anh chưa chọn — để sau); xuất CSV (FH-008).

## 4. Dữ liệu
Lưu chung tài liệu Nhật ký của ngày (một đọc / ghi, xóa cùng ngày):
```
users/{uid}/journal/{yyyy-mm-dd}
  dayMood?, dayEnergy?, daySleep?, dayStress?   int 1..10   ← mới, rules optInt
```
Cần đăng nhập để lưu (như Nhật ký). Ghi đè cả tài liệu (không merge) → app gộp với các ô sẵn có trước khi ghi.
**Deploy rules trước app** (`npm run deploy:rules`) để Firestore kiểm giới hạn 1–10 ngay từ lần ghi đầu.

## 5. Tiêu chí nghiệm thu
- [ ] Hôm nay: chấm 4 tiêu chí → điểm + mức hiện ngay; tải lại vẫn còn; Nhật ký cùng ngày thấy cùng số, các ô khác
      (nước, cân nặng…) không mất.
- [ ] Căng thẳng 10 → điểm tiêu chí 1; 7/5/8/căng 3 → 7,0 · Tốt.
- [ ] Nhật ký: chưa chọn tâm trạng tay → mức tự tính viền đứt; chọn tay thì giữ số tay.
- [ ] Báo cáo 7 / 30 / 90: số ô khớp bảng; kỳ trước trống → "—"; hover / phím ← → xem từng ngày.
- [ ] Rules từ chối 0, 11, 7.5; sáng / tối, 375px; `npm run check` sạch (test `dayRating.ts`).

## 6. Rủi ro & bảo mật
- Dữ liệu sức khỏe tinh thần: chỉ chủ tài khoản đọc / ghi; không analytics; dữ liệu mẫu demo là số giả.
- **Không chẩn đoán**: không dùng "trầm cảm / lo âu"; cuối báo cáo có lưu ý gặp bác sĩ / chuyên gia khi kéo dài > 2
  tuần, khẩn cấp 115. Chênh lệch chỉ ghi mũi tên + số, không tô đỏ.
