# Nhật ký sức khỏe

> Mã: `FH-000` · PRD: [000-khoi-tao](../product/prd/000-khoi-tao.md) · Cập nhật: 14/12/2026 · Trạng thái: Đang làm

## Mục đích
Mỗi tối ghi nhanh (≤ 30 giây) giấc ngủ, nước, cân nặng, tâm trạng để thấy xu hướng.

## Cách dùng / hành vi
- Lùi / tới ngày để ghi bù (không tới quá hôm nay). Ô nào cũng tùy chọn: giờ đi ngủ – thức dậy (tự tính số giờ, qua
  nửa đêm), số ly nước (nút − / +), cân nặng (kg, 1 chữ số thập phân), tâm trạng 1–5 (bấm lại để bỏ chọn), ghi chú.
- **Hôm nay thế nào?**: 4 tiêu chí, mỗi tiêu chí 5 lựa chọn bằng chữ của đánh giá ngày ([danh-gia-ngay.md](danh-gia-ngay.md)), lưu cùng nút Lưu.
  Tâm trạng 1–5 chưa chọn tay → hiện mức quy đổi từ điểm ngày (viền đứt); biểu đồ Tâm trạng dùng số tay, thiếu thì số này.
- Nút Lưu chỉ sáng khi có thay đổi. Chưa đăng nhập → hỏi đăng nhập (dữ liệu nhạy cảm, không lưu tạm trên máy).
- Xu hướng 7 / 30 ngày: giấc ngủ, nước, tâm trạng (cột, trung bình các ngày có ghi), cân nặng (đường).

## Quy tắc nghiệp vụ
- Chỉ hiển thị số anh tự ghi (và điểm ngày anh tự chấm, PRD-005); không không chẩn đoán. Dòng lưu ý: mất ngủ kéo dài, cân nặng đổi nhanh,
  buồn chán nhiều ngày → nên gặp bác sĩ.
- Trước khi lưu: bỏ ô trống / sai, kẹp giá trị khớp `firestore.rules` (`cleanEntry`).

## Dữ liệu
| Dữ liệu | Lưu ở đâu | Khóa / đường dẫn | Ghi chú |
|---|---|---|---|
| Nhật ký | Firestore | `users/{uid}/journal/{yyyy-mm-dd}` | ghi đè cả ngày |

## Mã nguồn
| File | Vai trò |
|---|---|
| `src/features/journal/JournalPage.tsx` | trang |
| `src/lib/journal.ts` | sleepHours, cleanEntry, series, average |

## Kiểm thử
- `lib.test.ts` (journal). Tay (14/12/2026, 375px): thêm 2 ly nước, Lưu → "đã ghi".

## Giới hạn & việc còn lại
- Xuất CSV (v0.3).

## Lịch sử
| Ngày | Phiên bản | Thay đổi |
|---|---|---|
| 14/12/2026 | 0.1.0 | Bản đầu |
| 14/12/2026 | 0.2.0 | Mục Hôm nay thế nào? 1–10, tâm trạng tự tính từ điểm ngày (FH-011) |
| 14/12/2026 | 0.2.0 | Ô Nước dùng chung với nút giọt nước trên thanh trên; thêm `waterAt` giờ từng ly (FH-004) |
