# Hôm nay — mục tiêu, chuỗi ngày

> Mã: `FH-000` · PRD: [000-khoi-tao](../product/prd/000-khoi-tao.md) · Cập nhật: 14/12/2026 · Trạng thái: Đang làm

## Mục đích
Mở app là thấy hôm nay đã tập gì, còn thiếu gì, và vào bài trong ≤ 2 chạm.

## Cách dùng / hành vi
- Lời chào theo giờ + tên, chấm "thở" (đạt đủ 4 mục tiêu → quầng rộng), chip chuỗi ngày.
- 4 thẻ mục tiêu (vòng tiến độ): Kegel x/3 hiệp, Meditation phút, Vận động phút (PRD-001), Tập trung phút — bấm
  vào là tới trang bài. Máy tính 4 cột, ≤ 860px 2 cột, ≤ 640px 1 cột.
- **Nghỉ nhanh**: 2 ô cạnh nhau (điện thoại ≤ 640px xếp dọc), một chạm mở bài: **Bình tĩnh** 2 phút (PRD-002) và
  **Nghỉ mắt 20-20-20** 30 giây + số lần hôm nay ([nghi-mat.md](nghi-mat.md)). Mỗi ô một màu dịu (xanh ngọc / xanh trời).
- Thẻ **Hôm nay thế nào?**: chấm 4 tiêu chí 1–10, lưu ngay vào Nhật ký của ngày, link Báo cáo ([danh-gia-ngay.md](danh-gia-ngay.md)).
- "Hôm nay đã tập": danh sách phiên (giờ, thời lượng, "chưa xong"). Thẻ Nhật ký: đã ghi / chưa ghi hôm nay.
- "Sửa mục tiêu": hộp thoại 4 ô số (giới hạn trong `GOAL_LIMITS`).

## Quy tắc nghiệp vụ
- Hiệp Kegel = phiên `kegel` `done: true`. Thư giãn = giây `breath` + `meditate`. Tập trung = giây `focus`.
- **Chuỗi ngày** = số ngày liên tiếp có ≥ 1 phiên `done` (PRD-000 câu 4, mặc định anh duyệt). Hôm nay chưa tập thì
  tính từ hôm qua (chưa tập sáng nay không làm mất chuỗi).
- Mặc định 3 hiệp / 10 phút / 50 phút (`DEFAULT_GOALS`) — 3 hiệp theo artifact Kegel.

## Dữ liệu
| Dữ liệu | Lưu ở đâu | Khóa / đường dẫn | Ghi chú |
|---|---|---|---|
| Mục tiêu | Firestore / localStorage | `users/{uid}/settings/main.goals` / `fh.goals` | chưa đăng nhập → trên máy |

## Mã nguồn
| File | Vai trò |
|---|---|
| `src/features/home/HomePage.tsx` | trang |
| `src/lib/sessions.ts` | totalsByDay, streak, goalProgress, normalizeGoals |

## Kiểm thử
- `lib.test.ts` (sessions: tổng theo ngày, chuỗi ngày có / không tập hôm nay, mục tiêu). Tay: tập một bài → vòng tăng.

## Giới hạn & việc còn lại
- Nhắc nhở theo giờ (v0.2).

## Lịch sử
| Ngày | Phiên bản | Thay đổi |
|---|---|---|
| 14/12/2026 | 0.1.0 | Bản đầu |
| 14/12/2026 | 0.2.0 | Thẻ Hôm nay thế nào? (FH-011) |
| 14/12/2026 | 0.2.0 | Ô Nghỉ nhanh: Bình tĩnh + Nghỉ mắt cạnh nhau, thay 2 thẻ to xếp chồng (FH-003) |
