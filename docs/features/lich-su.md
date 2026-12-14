# Lịch sử

> Mã: `FH-000` · PRD: [000-khoi-tao](../product/prd/000-khoi-tao.md) · Cập nhật: 14/12/2026 · Trạng thái: Đang làm

## Mục đích
Nhìn lại 30 ngày: ngày nào tập, tập bao nhiêu, từng phiên.

## Cách dùng / hành vi
- Mở từ menu tài khoản → "Lịch sử tập". Dải 30 ô (đậm = có bài hoàn thành, nhạt = chỉ có bài dở), 4 số: ngày có tập,
  hiệp Kegel, phút thở & thiền, phút tập trung.
- Danh sách phiên theo ngày (mới nhất trước). Chưa có phiên → màn rỗng + link Kegel.

## Quy tắc nghiệp vụ
- Dữ liệu 90 ngày gần nhất (UserProvider).

## Dữ liệu
| Dữ liệu | Lưu ở đâu | Khóa / đường dẫn | Ghi chú |
|---|---|---|---|
| Phiên | Firestore | `sessions` | đọc 90 ngày |

## Mã nguồn
| File | Vai trò |
|---|---|
| `src/features/history/HistoryPage.tsx` | trang |

## Kiểm thử
- Tay: trên môi trường test có 21 ngày mẫu.

## Giới hạn & việc còn lại
- Chưa có đường dẫn từ thanh dưới (điện thoại) — vào qua menu tài khoản.

## Lịch sử
| Ngày | Phiên bản | Thay đổi |
|---|---|---|
| 14/12/2026 | 0.1.0 | Bản đầu |
