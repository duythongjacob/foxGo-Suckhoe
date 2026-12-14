# Hôm nay — mục tiêu, chuỗi ngày

> Mã: `FH-000` · PRD: [000-khoi-tao](../product/prd/000-khoi-tao.md) · Cập nhật: 14/12/2026 · Trạng thái: Đang làm

## Mục đích
Mở app là thấy hôm nay đã tập gì, còn thiếu gì, và vào bài trong ≤ 2 chạm.

## Cách dùng / hành vi
- Lời chào theo giờ + tên, chấm "thở" (đạt đủ 4 mục tiêu → quầng rộng), chip chuỗi ngày.
- 4 thẻ mục tiêu (vòng tiến độ): Kegel x/3 hiệp, Meditation phút, Vận động phút (PRD-001), Tập trung phút — bấm
  vào là tới trang bài. Máy tính 4 cột, ≤ 860px 2 cột, ≤ 640px 1 cột.
- Thẻ **Hôm nay thế nào?** ngay dưới lời chào (gộp chấm ngày + Nghỉ nhanh cho gọn, anh yêu cầu 14/12/2026):
  - trái: chấm 4 tiêu chí 1–10 (2×2, ≤ 860px 1 cột), lưu ngay vào Nhật ký của ngày; điểm ngày + mức hiện ngay cạnh tiêu
    đề, link Báo cáo ([danh-gia-ngay.md](danh-gia-ngay.md));
  - phải (cột 300px, nền nhạt): **Nghỉ nhanh** 2 ô một chạm — **Bình tĩnh** 2 phút (PRD-002) và **Nghỉ mắt 20-20-20**
    30 giây + số lần hôm nay ([nghi-mat.md](nghi-mat.md)), thời lượng ở dòng phụ. ≤ 1200px cột này xuống dưới, 2 ô cạnh
    nhau; ≤ 640px xếp dọc.
- Hàng **uống nước** dưới Mục tiêu: Nước hôm nay · Nước 7 ngày qua, rồi thẻ Uống nước đúng cách rộng hết hàng
  ([uong-nuoc.md](uong-nuoc.md)); ≤ 860px xếp dọc.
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
| 14/12/2026 | 0.2.0 | Gộp Nghỉ nhanh vào thẻ Hôm nay thế nào?, điểm ngày lên đầu thẻ (FH-011) |
| 14/12/2026 | 0.2.0 | Hàng uống nước: Nước hôm nay, 7 ngày qua, Uống nước đúng cách (FH-004) |
