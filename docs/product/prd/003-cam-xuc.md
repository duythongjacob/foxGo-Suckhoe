# PRD-003: Check-in cảm xúc — chấm nhanh bất cứ lúc nào, đánh giá hôm nay, thống kê

| | |
|---|---|
| Mã | FH-010 (tách "check-in cảm xúc" khỏi FH-009 trong ROADMAP) |
| Trạng thái | Đã duyệt 14/12/2026 (mặc định) — **để sau**, chưa code. Lưu ý khi làm: app dùng linh vật chấm, không dùng cáo → 5 mức vẽ "chấm có mặt" thay mặt cáo |
| Người duyệt | Anh (Product Owner) |
| Ngày | 2026-12-14 |

## 1. Vấn đề
Anh muốn (14/12/2026) "đánh giá ngày hôm nay, có thể nhấn bất cứ lúc nào buồn, có thống kê". Hiện:
- Nhật ký chỉ có **tâm trạng 1–5 một lần / ngày**, thường ghi buổi tối → quên mất lúc buồn thật sự là lúc nào, vì sao.
- Lúc đang buồn không có chỗ "trút" nhanh; các bài giảm stress (PRD-002) phải tự nhớ mà mở.
- Không thấy được quy luật: buồn hay rơi vào giờ nào, thứ mấy, đi kèm chuyện gì.

## 2. Mục tiêu & chỉ số thành công
- Chấm một lần cảm xúc trong **≤ 2 chạm, < 10 giây**, từ bất kỳ trang nào.
- Lúc buồn / tệ → **1 chạm** sang bài Bình tĩnh hoặc 5-4-3-2-1.
- Sau 2 tuần dùng, anh tự trả lời được "mình hay buồn lúc nào, vì gì" từ trang thống kê.

## 3. Phạm vi
**Trong phạm vi (v0.3):**
1. **Chấm nhanh** — nút mặt cười trên thanh trên (mọi trang, cạnh nút Bình tĩnh) + thẻ "Bạn thấy thế nào?" ở Hôm nay
   + phím tắt `M`. Mở bảng nhỏ (điện thoại: tấm trượt từ dưới lên):
   - 5 mức bằng **mặt cáo** (sinh từ `gen_fox.py`, không vẽ tay): 1 Rất tệ · 2 Buồn · 3 Bình thường · 4 Vui · 5 Rất vui.
   - Bấm một mặt = **lưu ngay** (chạm thứ nhất). Sau đó tùy chọn: chọn **lý do** (nhiều chip) và **một dòng ghi chú**
     (≤ 140 ký tự), tự lưu khi đóng.
   - Lý do có sẵn: Công việc · Gia đình · Bạn bè / người yêu · Sức khỏe · Giấc ngủ · Tiền bạc · Học tập · Thời tiết ·
     Một mình · Khác. Không tự thêm lý do mới ở bản này.
   - Chấm bao nhiêu lần một ngày cũng được; sửa / xóa lần chấm trong ngày.
2. **Gợi ý khi buồn** — chọn mức 1–2 → ngay trong bảng hiện "Thử Bình tĩnh 2 phút" và "5-4-3-2-1" (1 chạm), kèm câu
   nhẹ "Cảm ơn bạn đã ghi lại. Buồn cũng là bình thường." Không bắt buộc, không bật lên tự động.
3. **Đánh giá hôm nay** — Hôm nay hiện dải các lần chấm trong ngày (chấm màu theo giờ) và **trung bình ngày**.
   Nhật ký: ô tâm trạng **tự điền** bằng trung bình làm tròn nếu anh chưa tự chọn; anh chọn tay thì giữ số của anh
   (ghi rõ "tự tính từ 3 lần chấm" / "bạn chọn").
4. **Trang thống kê "Cảm xúc"** `#/cam-xuc` (máy tính: thanh trên; điện thoại: từ thẻ ở Hôm nay + menu tài khoản):
   - Đường cảm xúc 7 / 30 ngày (trung bình ngày, chấm mờ = từng lần).
   - **Theo giờ**: Sáng (5–11h) · Trưa (11–14h) · Chiều (14–18h) · Tối (18–23h) · Khuya (23–5h) — trung bình + số lần.
   - **Theo thứ** trong tuần.
   - **Lý do**: lý do nào hay đi kèm lúc buồn (mức 1–2) và lúc vui (4–5), đếm số lần.
   - **Đặt cạnh**: giờ ngủ (Nhật ký) và phút vận động / thiền mỗi ngày trên cùng trục thời gian — **chỉ đặt cạnh, không
     kết luận** ("ngủ ít làm bạn buồn" là không được viết).
   - Danh sách các lần chấm gần đây (giờ, mặt, lý do, ghi chú) — sửa / xóa.
5. **Dòng quan tâm nhẹ** — 7 ngày gần nhất có ≥ 5 lần chấm và hơn nửa ở mức 1–2 → trang Cảm xúc + Hôm nay hiện một
   dòng dịu: "Mấy hôm nay có vẻ nặng nề. Nói chuyện với người thân hoặc chuyên gia có thể giúp — khẩn cấp gọi 115."
   Ẩn được 7 ngày. Không đỏ, không chấm điểm, không gửi thông báo.

**Ngoài phạm vi:** nhắc chấm theo giờ (đi chung FH-004 nhắc nhở), chuỗi ngày / huy hiệu cho cảm xúc (không biến thành
nghĩa vụ), AI đọc ghi chú / phân tích, tự thêm lý do, xuất CSV (đi chung FH-008), chia sẻ cho người khác.

## 4. User stories
- Là người vừa có cuộc gọi khó chịu, tôi muốn bấm một mặt buồn trong 2 giây rồi quay lại việc.
- Là người đang buồn, tôi muốn được gợi ý một bài thở ngắn ngay lúc đó.
- Là người muốn hiểu mình, tôi muốn thấy mình hay buồn vào tối Chủ nhật hay sáng thứ Hai, vì công việc hay giấc ngủ.
- Là người ghi nhật ký buổi tối, tôi không muốn chấm tâm trạng hai lần.

## 5. Yêu cầu chi tiết & thiết kế
**Dữ liệu (Firestore, thêm vào `firestore.rules`):**
```
users/{uid}/moods/{id}
  date        'YYYY-MM-DD'   ngày theo giờ máy
  at          number         Date.now() lúc chấm
  level       int 1..5
  reasons?    string[] ≤ 5   mã trong danh sách cố định ('work','family','love','health','sleep','money','study','weather','alone','other')
  note?       string ≤ 140
  updatedAt   number
```
Rules: chỉ chủ sở hữu đọc / ghi; kiểm `level` int 1–5, `reasons` là list ≤ 5 và mỗi mã thuộc danh sách, `note` ≤ 140.
Đọc 90 ngày như phiên tập. Demo (`dev:test`) có dữ liệu mẫu; chưa đăng nhập → lưu tạm trên máy như phiên tập
(*mặc định*, xem câu hỏi mở 3).

**Hàm thuần** `src/lib/moods.ts` (+ test): `dayAverage`, `byDayPart`, `byWeekday`, `reasonCounts(level range)`,
`needsCare(moods, today)` (quy tắc mục 3.5), `journalMood(entry, moods)` (số của anh > số tự tính).

**Giao diện:** mặt cáo 5 mức từ `Fox.Files` (thêm biểu cảm nếu thiếu → `gen_fox.py`); màu mức: dải trung tính →
xanh ngọc, **không dùng đỏ** cho mức buồn (tránh cảm giác "sai"). Nút chỉ icon có `aria-label`; 375px; sáng / tối.
Nhật ký: ô tâm trạng thêm chữ nhỏ nguồn số. Điện thoại: thanh dưới giữ nguyên 5 mục, Cảm xúc vào qua thẻ Hôm nay
và menu tài khoản.

## 6. Tiêu chí nghiệm thu
- [ ] Từ trang bất kỳ, nút mặt cười / phím `M` → bấm một mặt = đã lưu (có xác nhận nhẹ); lý do + ghi chú tùy chọn.
- [ ] Chọn mức 1–2 → hiện 2 nút sang Bình tĩnh / 5-4-3-2-1, bấm là chạy.
- [ ] Hôm nay hiện các lần chấm + trung bình; Nhật ký tự điền khi chưa chọn tay, giữ số chọn tay.
- [ ] Trang Cảm xúc: đường 7 / 30 ngày, theo giờ, theo thứ, lý do lúc buồn / vui, đặt cạnh giấc ngủ & phút tập;
      sửa / xóa lần chấm.
- [ ] Dòng quan tâm hiện đúng quy tắc, ẩn được 7 ngày, không có chữ chẩn đoán.
- [ ] Rules từ chối level ngoài 1–5, lý do lạ, ghi chú > 140; người khác không đọc được.
- [ ] Sáng / tối, 375px, giảm chuyển động; `npm run check` sạch (test `moods.ts`).

## 7. Rủi ro & bảo mật
- **Dữ liệu sức khỏe tinh thần — nhạy cảm nhất app.** Chỉ ở tài khoản của anh (rules chỉ chủ sở hữu), không gửi dịch
  vụ ngoài, không analytics, không đưa vào bundle; xóa được từng lần chấm. Repo công khai → dữ liệu mẫu demo là số giả.
- **Không chẩn đoán**: không dùng chữ "trầm cảm", "lo âu", không điểm số sức khỏe tinh thần. Dòng quan tâm chỉ gợi ý
  nói chuyện / gặp chuyên gia, có 115 khi khẩn cấp.
- **Không gây áp lực**: không chuỗi, không nhắc, không so sánh "hôm nay tệ hơn hôm qua" bằng chữ.
- Thống kê "đặt cạnh" dễ bị đọc thành nhân quả → chú thích "chỉ để bạn tự so, không phải nguyên nhân".

## 8. Kế hoạch release
v0.3.0 cùng PRD-002, nhánh `feature/FH-010-cam-xuc` (sau FH-002). Deploy rules trước app. Hoàn tác: Hosting Rollback;
collection mới, bản cũ không đọc nên không vỡ.
Công sức ước lượng: bảng chấm nhanh + mặt cáo (~1/4), trang thống kê (~1/2), Nhật ký / Hôm nay / rules / test (~1/4).

## Câu hỏi mở (mặc định nếu anh không đổi)
1. Biểu tượng 5 mức — *mặc định: mặt cáo linh vật*; hay mặt tròn đơn giản?
2. Bấm mặt là lưu ngay — *mặc định: có* (lý do / ghi chú thêm sau); hay bấm "Lưu" mới lưu?
3. Chưa đăng nhập — *mặc định: lưu tạm trên máy như phiên tập*; hay bắt đăng nhập như Nhật ký (vì nhạy cảm)?
4. Nhật ký tự điền tâm trạng từ trung bình — *mặc định: có*; hay để Nhật ký riêng biệt?
5. Dòng quan tâm (7 ngày, ≥ 5 lần, > nửa buồn) — *mặc định: có*; hay tắt hẳn?
6. Phím tắt `M` — *mặc định: có*.
