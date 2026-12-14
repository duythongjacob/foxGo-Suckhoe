# Nghỉ mắt 20-20-20

> Mã: `FH-003` · PRD: [004-nghi-mat](../product/prd/004-nghi-mat.md) · Cập nhật: 14/12/2026 · Trạng thái: Đang làm

## Mục đích
Cho mắt nghỉ đúng cách khi ngồi máy lâu: mỗi 20 phút nhìn xa khoảng 6 mét (20 feet) trong 20 giây, kèm chớp mắt chậm.
Gắn vào pha nghỉ của Tập trung để không phải tự nhớ.

## Cách dùng / hành vi
- **Màn nghỉ mắt** (phủ toàn màn hình, nền tối dịu, bắt đầu ngay khi mở):
  - Bài **30 giây**: nhìn xa 20 giây → chớp mắt chậm 10 giây (10 lần, hình mắt chớp theo nhịp).
  - Bài **2 phút**: nhìn xa 20 → chớp 10 → nhắm mắt 30 → đảo mắt 4 vòng (lên – xuống – trái – phải, 2 giây mỗi hướng)
    → nhìn xa 20 (tổng 112 giây).
  - Mỗi bước: hình mắt, tên bước, số giây còn lại, lời nhắc, thanh tiến độ; tiếng tít nhẹ khi đổi bước, "ting" khi
    xong. Xong → "Mắt đã được nghỉ" rồi tự đóng sau 2,5 giây. Esc / nút ✕ thoát bất cứ lúc nào.
- **Lối vào**:
  - Trang Tập trung, pha nghỉ: thẻ "Nghỉ mắt 20-20-20" (trên thẻ gợi ý nghỉ) — nút 30 giây / 2 phút; nghỉ dài thì
    bài 2 phút là nút chính.
  - Hôm nay: thẻ "Nghỉ mắt 20 giây" dưới thẻ Bình tĩnh (mở bài 30 giây).
  - Lời nhắc giữa phiên (xem dưới) có nút "Bắt đầu".
- **Nhắc giữa phiên tập trung** — Tập trung › Cài đặt › "Nhắc nghỉ mắt mỗi 20 phút" (mặc định **tắt**): khi pha tập
  trung ≥ 30 phút đang chạy, tới mốc 20 / 40 / 60… phút → tiếng tít nhẹ + lời nhắc góc dưới phải (20 giây), đồng hồ
  tập trung **vẫn chạy**. Không nhắc đúng lúc hết phiên (đã có pha nghỉ).
- **Số lần**: Hôm nay và Tập trung hiện "Đã nghỉ mắt N lần hôm nay".

## Quy tắc nghiệp vụ
- Một lần nghỉ mắt = làm được ≥ 15 giây trong một lần mở màn (hoặc xong bài); mỗi lần mở chỉ tính một lần.
- Nhắc: mốc tính theo thời gian đã chạy của pha (`durationMin − còn lại`, trừ lúc tạm dừng). Mốc đã qua hơn 1 phút mà
  mới thấy (tab ẩn, máy ngủ) → nhận mốc, **không** nhắc — không dồn lời nhắc khi quay lại. Mốc đã xử lý lưu theo
  `startedAt` của phiên → nhiều tab không nhắc trùng.
- Không ghi phiên Firestore: 20 giây quá ngắn, không tính vào mục tiêu phút / chuỗi ngày (PRD-004 câu 3).

## Dữ liệu
| Dữ liệu | Lưu ở đâu | Khóa / đường dẫn | Ghi chú |
|---|---|---|---|
| Số lần nghỉ mắt theo ngày | localStorage | `fh.eyes.log` | chỉ trên máy, giữ 60 ngày, nhiều tab cùng thấy |
| Mốc nhắc đã xử lý | localStorage | `fh.eyes.nudge` | `{ s: startedAt, m: mốc }` |
| Công tắc nhắc | localStorage | `fh.focus.settings.eyeNudge` | mặc định `false` |

## Mã nguồn
| File | Vai trò |
|---|---|
| `src/lib/eyes.ts` (+ `eyes.test.ts`) | bài 30 giây / 2 phút, `eyeNudge` (mốc nhắc), đếm số lần, lưu ý an toàn |
| `src/app/eyesStore.ts` | mở / đóng màn, nhật ký số lần, mốc nhắc |
| `src/features/eyes/EyeBreakOverlay.tsx` | màn nghỉ mắt (gắn ở `app/Root.tsx`, nạp lười) |
| `src/components/EyeIcon.tsx` | hình mắt: nhìn xa, chớp, nhắm, nhìn 4 hướng |
| `src/app/FocusTimer.tsx` | lời nhắc giữa phiên |
| `src/features/focus/FocusPage.tsx`, `src/features/home/HomePage.tsx` | thẻ nghỉ mắt, công tắc, số lần |

## Kiểm thử
- `eyes.test.ts`: thời lượng bài, tư thế khớp pha, mốc nhắc 50 / 60 / 25 phút, tạm dừng, tab ẩn lâu, cài đặt mặc định
  tắt, nhật ký.
- Tay: Hôm nay → "Nghỉ mắt 20 giây" → chạy hết → tự đóng, số lần +1. Tập trung đặt 30 phút + bật nhắc → phút 20 có
  lời nhắc, đồng hồ không dừng. Giảm chuyển động → mắt không chớp động. 375px: nút 30 giây / 2 phút xuống một hàng.

## Nguồn khuyến nghị
- American Academy of Ophthalmology — quy tắc 20-20-20 (mỗi 20 phút nhìn vật cách 20 feet ≈ 6 m trong 20 giây) và lời
  khuyên chớp mắt thường xuyên khi dùng máy tính để giảm khô, mỏi mắt.
- WHO / Bộ Y tế — khuyến nghị nghỉ giải lao định kỳ khi làm việc lâu với màn hình.
- Chữ trong app tự viết, không chép nguyên văn.

## Giới hạn & việc còn lại
- Không chữa cận / loạn thị, không đo khoảng cách mặt – màn hình. Lưu ý trong màn bài: mỏi kéo dài, mờ không hết,
  đau / đỏ mắt, nhìn đôi, chớp sáng / chấm đen bay → đi khám bác sĩ mắt.
- Nhắc theo giờ khi không chạy Tập trung → FH-004.

## Lịch sử
| Ngày | Phiên bản | Thay đổi |
|---|---|---|
| 14/12/2026 | 0.2.0 | Bản đầu |
