# Cài đặt

> Mã: `FH-000` · PRD: [000-khoi-tao](../product/prd/000-khoi-tao.md) · Cập nhật: 16/12/2026 · Trạng thái: Đang làm

## Mục đích
Chỉnh giao diện và cách báo khi tập, lưu trên máy này.

## Cách dùng / hành vi
- Bánh răng trên thanh trên → ngăn Cài đặt (máy tính: bên phải; điện thoại: trượt từ dưới).
- Giao diện: Sáng / Tối / Theo máy, màu nhấn (6 màu), bố cục máy tính trên điện thoại · Chữ: cỡ chữ · Nền: Trơn /
  Giấy chấm / Caro · Khi tập: Âm báo, Giọng đọc tiếng Việt (Kegel), Rung · Hiệu ứng: Giảm chuyển động. "Khôi phục mặc định".

## Quy tắc nghiệp vụ
- Áp ngay; script đầu `index.html` đặt lại trước khi vẽ để không chớp. Mục tiêu hằng ngày sửa ở Hôm nay.

## Dữ liệu
| Dữ liệu | Lưu ở đâu | Khóa / đường dẫn | Ghi chú |
|---|---|---|---|
| Cài đặt | localStorage | `fh.settings` | |
| Sáng / tối | localStorage | `fh.theme` | |
| Bố cục máy tính | localStorage | `fh.desktopMode` | |

## Mã nguồn
| File | Vai trò |
|---|---|
| `src/app/SettingsDrawer.tsx`, `SettingsProvider.tsx`, `settingsStore.ts` | ngăn, áp vào `<html>` |
| `src/lib/settings.ts` (+ `settings.test.ts`) | kiểu, mặc định, chuẩn hóa |

## Kiểm thử
- `settings.test.ts` (khóa + bảng màu khớp `index.html`). Tay: đổi màu nhấn → quả cầu, vòng đổi theo.

## Giới hạn & việc còn lại
- —

## Lịch sử
| Ngày | Phiên bản | Thay đổi |
|---|---|---|
| 14/12/2026 | 0.1.0 | Bản đầu |
| 16/12/2026 | Chưa phát hành | Thêm Giọng đọc tiếng Việt |
