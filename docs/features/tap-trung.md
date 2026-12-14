# Tập trung (Pomodoro)

> Mã: `FH-000` · PRD: [000-khoi-tao](../product/prd/000-khoi-tao.md) · Cập nhật: 14/12/2026 · Trạng thái: Đang làm

## Mục đích
Tập trung từng phiên và nghỉ cho thật — chép "Tập trung & nghỉ" của FoxGo Mind (FM-030).

## Cách dùng / hành vi
- 3 pha: Tập trung / Nghỉ ngắn / Nghỉ dài; vòng đếm ngược, chấm phiên trong chu kỳ, ô "Đang làm gì…".
- Pha nghỉ: thẻ gợi ý nghỉ đúng cách. Hết giờ: âm báo, lời nhắc, sang pha kế nhưng chờ bấm Bắt đầu.
- Giới hạn mỗi ngày: gần chạm → nhắc; vượt → khuyên dừng hẳn. 7 ngày gần đây + cài đặt thời lượng.
- Pha nghỉ: thẻ **Nghỉ mắt 20-20-20** (bài 30 giây / 2 phút); cài đặt có công tắc nhắc nghỉ mắt mỗi 20 phút trong
  phiên ≥ 30 phút (mặc định tắt) — xem [nghi-mat.md](nghi-mat.md).
- Viên đồng hồ trên thanh trên khi đang chạy; tiêu đề tab "12:34 · Tập trung". Chạy tiếp khi chuyển trang / tải lại.

## Quy tắc nghiệp vụ
- Như Mind (`lib/focus.ts`, mốc `endsAt` — không đếm từng giây). Thêm: phiên tập trung đủ giờ ghi thành phiên
  `focus` để tính vào Hôm nay và chuỗi ngày (đồng bộ máy); phút trong `fh.focus.log` vẫn chỉ trên máy.

## Dữ liệu
| Dữ liệu | Lưu ở đâu | Khóa / đường dẫn | Ghi chú |
|---|---|---|---|
| Đồng hồ, cài đặt, phút theo ngày | localStorage | `fh.focus.state` / `fh.focus.settings` / `fh.focus.log` | nhiều tab cùng thấy (sự kiện storage) |
| Phiên | Firestore | `sessions` `kind: 'focus'`, `exercise: 'pomodoro'` | |

## Mã nguồn
| File | Vai trò |
|---|---|
| `src/features/focus/FocusPage.tsx` | trang |
| `src/app/focusStore.ts`, `FocusTimer.tsx`, `FocusClock.tsx` | kho, xử lý hết giờ, viên đồng hồ |
| `src/lib/focus.ts` (+ `focus.test.ts`) | hàm thời gian |

## Kiểm thử
- `focus.test.ts` (chép Mind). Tay: đặt 5 phút, chạy hết → thông báo + Hôm nay cộng 5 phút.

## Giới hạn & việc còn lại
- —

## Lịch sử
| Ngày | Phiên bản | Thay đổi |
|---|---|---|
| 14/12/2026 | 0.1.0 | Bản đầu |
| 14/12/2026 | 0.2.0 | Thẻ nghỉ mắt trong pha nghỉ, công tắc nhắc nghỉ mắt (FH-003) |
