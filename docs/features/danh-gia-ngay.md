# Đánh giá ngày + báo cáo xu hướng

> Mã: `FH-011` · PRD: [005-danh-gia-ngay](../product/prd/005-danh-gia-ngay.md) · Cập nhật: 14/12/2026 · Trạng thái: Đang làm

## Mục đích
Mỗi ngày chấm nhanh 4 tiêu chí, ra một điểm ngày dễ so, và xem xu hướng 7 / 30 / 90 ngày.

## Cách dùng / hành vi
- **Chấm** (thẻ "Hôm nay thế nào?" ở Hôm nay — lưu ngay mỗi chạm; mục cùng tên trong Nhật ký — lưu với nút Lưu):
  Tâm trạng · Năng lượng · Giấc ngủ (chất lượng) · Căng thẳng, mỗi tiêu chí một **thanh kéo 5 nấc chữ** xếp tệ → tốt
  (anh chốt 14/12/2026 "dạng kéo cho đẹp, mỗi lần kéo sẽ tới khoảng text" — trước đó nút chữ, trước nữa 10 nút số):
  Tâm trạng *Rất buồn · Buồn · Bình thường · Vui · Tuyệt* · Năng lượng *Kiệt sức · Mệt · Bình thường · Khỏe · Tràn đầy* ·
  Giấc ngủ *Rất tệ · Chập chờn · Tạm được · Ngon · Rất ngon* · Căng thẳng *Rất căng · Căng · Hơi căng · Nhẹ nhàng · Thư thái*.
  - Kéo núm → dừng đúng nấc chữ gần nhất, đoạn tới núm tô màu, chữ đang chọn đậm; **thả tay mới lưu** (không ghi
    liên tục khi kéo). Bấm chữ dưới thanh = chọn nấc. Phím ← → / Home / End đi từng nấc (Tab vào thanh).
  - Chưa chấm: núm ẩn, chạm / kéo đâu chấm đó. Đã chấm: nút × cuối thanh = bỏ chấm.
  - Kết quả "8/10 · Tốt · từ 3/4 tiêu chí": ở Hôm nay cạnh tiêu đề thẻ, ở Nhật ký dưới bộ chấm. Hôm nay máy tính 2 cột
    (thanh 400px), ≤ 1200px thanh giãn theo cột, điện thoại tên tiêu chí ở trên.
- **Nhật ký**: ô Tâm trạng 1–5 chưa chọn tay → nút mức quy đổi có viền đứt + chữ "tự tính từ điểm ngày"; biểu đồ
  Tâm trạng ở Xu hướng dùng số tay, thiếu thì số quy đổi.
- **Báo cáo** `#/danh-gia` (thanh trên "Đánh giá"; điện thoại: menu tài khoản › Đánh giá ngày; link "Báo cáo" ở thẻ
  Hôm nay): chọn 7 / 30 / 90 ngày →
  - 4 ô: Điểm trung bình (+ mức) · So với N ngày trước · Ngày đã chấm · Cao nhất · thấp nhất (kèm ngày).
  - Xu hướng: chấm = điểm từng ngày, đường = trung bình 7 ngày; rê chuột / chạm / phím ← → xem số ngày.
  - Từng tiêu chí: trung bình, biểu đồ nhỏ, chênh kỳ trước ("· tốt hơn" khi đi đúng chiều — căng thẳng giảm là tốt).
  - Phân bố mức: dải 5 bậc + bảng số ngày, %. Số liệu từng ngày: "Xem bảng".

## Quy tắc nghiệp vụ
- Điểm tiêu chí "tốt" = điểm chấm; căng thẳng = 11 − điểm. Điểm ngày = trung bình các tiêu chí đã chấm, 1 số lẻ.
- Mức = ⌈làm tròn(điểm) / 2⌉: 1–2 Rất tệ · 3–4 Chưa tốt · 5–6 Bình thường · 7–8 Tốt · 9–10 Rất tốt.
- Trung bình trượt 7 ngày: cửa sổ 7 ngày kết thúc ở ngày đó, cần ≥ 3 ngày có điểm; đầu kỳ lấy cả 6 ngày trước kỳ.
- Kỳ trước = N ngày liền trước kỳ đang xem. Cao / thấp nhất bằng điểm → lấy ngày gần nhất.
- Báo cáo 90 ngày dựa trên dữ liệu UserProvider đang nghe (90 ngày).

- Quy đổi: lựa chọn thứ i (0–4, tệ → tốt) = điểm tốt 2·(i+1) → 2 / 4 / 6 / 8 / 10, lưu điểm thô 1–10 (căng thẳng lưu
  ngược 9 / 7 / 5 / 3 / 1) — `choiceValue`. Điểm cũ chấm số lẻ (VD 7) vẫn tính đúng, hiện ở lựa chọn cùng mức (`choiceIndex`).

## Dữ liệu
| Dữ liệu | Lưu ở đâu | Khóa / đường dẫn | Ghi chú |
|---|---|---|---|
| 4 tiêu chí | Firestore | `users/{uid}/journal/{ngày}` `dayMood` `dayEnergy` `daySleep` `dayStress` | int 1–10, rules `optInt`; cần đăng nhập |

## Mã nguồn
| File | Vai trò |
|---|---|
| `src/lib/dayRating.ts` (+ `dayRating.test.ts`) | tiêu chí, điểm ngày, quy đổi mức, `journalMood`, `withRating`, `trend`, `summarize` |
| `src/components/DayRating.tsx` | bộ chấm 4 × 10 + dòng kết quả |
| `src/components/TrendChart.tsx` | biểu đồ xu hướng SVG có tooltip; khung = bề ngang thật của thẻ (ResizeObserver), cao 260px → chữ trục luôn 11px |
| `src/features/report/ReportPage.tsx` | trang báo cáo |
| `src/features/home/HomePage.tsx` (`TodayCheckin`, dùng `DayResult` gọn trên đầu thẻ), `src/features/journal/JournalPage.tsx` | lối chấm |
| `firestore.rules`, `src/lib/journal.ts` (`cleanEntry`) | kiểm / dọn trường mới |

## Kiểm thử
- `dayRating.test.ts`: điểm + thang đảo, quy đổi 10 số, số lẻ, tâm trạng tay vs tự tính, gộp giữ ô khác, cleanEntry,
  tổng hợp kỳ / kỳ trước / phân bố, trung bình trượt.
- Tay (`dev:test` có 3 tuần mẫu): Hôm nay chấm → Nhật ký cùng ngày thấy số, nước / cân nặng không mất; báo cáo 7 / 30 /
  90; tối; 375px.

## Giới hạn & việc còn lại
- Chỉ để tự theo dõi, không chẩn đoán; cuối báo cáo có lưu ý gặp bác sĩ / chuyên gia, khẩn cấp 115.
- Để sau: theo thứ / lịch nhiệt, đặt cạnh việc tập, chấm nhiều lần / ngày (FH-010), xuất CSV (FH-008).
- Dữ liệu mẫu `dev:test` chỉ sinh lần đầu: trình duyệt đã có `fh.demo` cũ → xóa khóa đó để thấy điểm mẫu.

## Lịch sử
| Ngày | Phiên bản | Thay đổi |
|---|---|---|
| 14/12/2026 | 0.2.0 | Bản đầu |
| 14/12/2026 | 0.2.0 | Chấm bằng chữ 5 lựa chọn / tiêu chí thay 10 nút số; thẻ Hôm nay gộp Nghỉ nhanh |
| 14/12/2026 | 0.2.0 | Thanh kéo 5 nấc chữ thay nút chữ (thả tay mới lưu, × bỏ chấm) |
