# Meditation

> Mã: `FH-000` · PRD: [000-khoi-tao](../product/prd/000-khoi-tao.md) · Cập nhật: 14/12/2026 · Trạng thái: Đang làm

## Mục đích
Tên trang trên giao diện: **Meditation** (anh đổi từ "Thở & Thiền" 14/12/2026); đường dẫn vẫn `#/tho`.
Vài phút thở chậm hoặc ngồi thiền có hẹn giờ, kèm nhạc thư giãn nếu muốn.

## Cách dùng / hành vi
- **Thở có nhịp**: Thở hộp 4-4-4-4 ×8 · Thở 4-7-8 ×4 (hít mũi, thở ra miệng) · Thở bụng 4/6 ×12. Quả cầu phồng khi
  hít / giữ, xẹp khi thở ra, đổi cỡ đúng bằng thời lượng pha.
- **Thiền hẹn giờ**: 5 / 10 / 15 / 20 phút; chuông 1 tiếng lúc bắt đầu, 3 tiếng lúc kết thúc; tùy chọn chuông mỗi 1 /
  5 phút. Chuông kêu thì nhạc thư giãn nhỏ còn 30% rồi to lại.
- Nút "Bật nhạc" ngay dưới đồng hồ. Bên phải: phút thư giãn hôm nay + 7 ngày.

## Quy tắc nghiệp vụ
- Mục tiêu "Thở & thiền" = tổng phút cả hai (mặc định 10 phút).
- Chuông giữa chừng: mỗi khoảng là một lần lặp của máy nhịp → chuông rơi đúng lúc đổi khoảng; khoảng chia hết mọi lựa chọn
  thời gian.
- Lưu ý dưới trang: chóng mặt, khó thở thì dừng, thở tự nhiên.

## Dữ liệu
| Dữ liệu | Lưu ở đâu | Khóa / đường dẫn | Ghi chú |
|---|---|---|---|
| Phiên | Firestore | `sessions` `kind: 'breath'` (box/478/belly) hoặc `'meditate'` (timer) | |

## Mã nguồn
| File | Vai trò |
|---|---|
| `src/features/breath/BreathPage.tsx` | trang |
| `src/lib/exercises.ts` | BREATHS, MEDITATE_MINUTES, MEDITATE_INTERVALS |

## Kiểm thử
- `lib.test.ts` (rhythm với bài 4-7-8). Tay: thở 4-7-8 đủ nhịp; thiền 5 phút kêu chuông đầu – cuối.

## Giới hạn & việc còn lại
- Thiền có giọng đọc, quét cơ thể (v0.3).

## Lịch sử
| Ngày | Phiên bản | Thay đổi |
|---|---|---|
| 14/12/2026 | 0.1.0 | Bản đầu |

> Chế độ thứ 3 "Thả lỏng" (thả lỏng cơ, quét cơ thể, 5-4-3-2-1) và màn Bình tĩnh: xem [giam-stress.md](giam-stress.md).
