# Máy nhịp dùng chung

> Mã: `FH-000` · PRD: [000-khoi-tao](../product/prd/000-khoi-tao.md) · Cập nhật: 14/12/2026 · Trạng thái: Đang làm

## Mục đích
Một bộ đếm nhịp cho mọi bài có pha (Kegel, thở, thiền): bài chỉ là dữ liệu, không phải viết lại đồng hồ.

## Cách dùng / hành vi
- Bắt đầu / tạm dừng / làm lại. Quả cầu phồng ở pha siết / hít / giữ, xẹp ở pha thả / thở ra; vòng ngoài = tiến độ
  cả bài; giữa quả cầu: tên pha, giây còn lại, lần thứ mấy.
- Đổi pha: tiếng tít (và rung nếu bật). Xong: "ting ting".
- Đang tập giữ màn hình sáng (Screen Wake Lock); trình duyệt không hỗ trợ → dòng nhắc vàng "đừng tắt màn hình".

## Quy tắc nghiệp vụ
- Thời gian tính từ `performance.now()` trừ lúc tạm dừng; trạng thái = hàm thuần `stateAt(program, elapsedMs)` →
  không trôi khi tab chạy nền / máy chậm.
- Phiên ghi khi: xong (`done: true`); làm lại / đổi bài / rời trang giữa chừng (`done: false`, `useSaveOnLeave`).
  Phiên < 30 giây bỏ (`MIN_SESSION_SEC`) — tránh lưu những lần bấm thử.

## Dữ liệu
| Dữ liệu | Lưu ở đâu | Khóa / đường dẫn | Ghi chú |
|---|---|---|---|
| Phiên tập | Firestore | `users/{uid}/sessions/{id}` | `kind, exercise, date, startedAt, durationSec, reps?, done` |

## Mã nguồn
| File | Vai trò |
|---|---|
| `src/lib/rhythm.ts` | `stateAt`, `phaseChanged`, nhãn pha |
| `src/app/useRhythm.ts` | hook chạy bài, Wake Lock, `useSaveOnLeave` |
| `src/components/RhythmStage.tsx` | vòng + quả cầu + chữ |
| `src/app/chime.ts` | tít, ting, chuông thiền, rung |

## Kiểm thử
- `lib.test.ts` (rhythm: từng pha, lần lặp, xong bài; sessions: shouldSave). Tay (14/12/2026): tập 33 giây rồi chuyển trang → Hôm nay hiện "Kegel · Cơ bản · chưa xong".

## Giới hạn & việc còn lại
- Điện thoại khóa màn hình giữa bài có thể dừng JS — Wake Lock chỉ giảm rủi ro.

## Lịch sử
| Ngày | Phiên bản | Thay đổi |
|---|---|---|
| 14/12/2026 | 0.1.0 | Bản đầu |
