# Nhạc thư giãn + nhạc trên máy

> Mã: `FH-000` · PRD: [000-khoi-tao](../product/prd/000-khoi-tao.md) · Cập nhật: 14/12/2026 · Trạng thái: Đang làm

## Mục đích
Âm nền khi thở, thiền, tập trung — âm tự tạo như Mind, hoặc nhạc của chính anh từ máy.

## Cách dùng / hành vi
- Nút tai nghe trên thanh trên (và "Bật nhạc" ở trang Thở / Tập trung) mở bảng: Mưa · Sóng biển · Nhiễu nâu · Đàn ngân
  · Nhạc của bạn; Phát / Tạm dừng; âm lượng; tự tắt sau 15–90 phút. Phát tiếp khi chuyển trang; đang phát thì nút có
  3 vạch nhảy.
- **Nhạc của bạn**: "Chọn file" (nhiều file) hoặc "Chọn thư mục" (đi sâu 2 cấp) → danh sách phát sắp theo tên (số tự
  nhiên: "2" trước "10"); Lần lượt / Ngẫu nhiên / Lặp một bài; bài trước / sau; bấm tên bài để phát.
- Chrome / Edge máy tính nhớ thư mục: mở lại app → "Thư mục đã nhớ: … · mở lại" (trình duyệt hỏi quyền) · "quên".
  Trình duyệt khác chọn lại mỗi lần.
- Màn khóa điện thoại / phím media: tên bài, phát / dừng, bài trước / sau (Media Session).

## Quy tắc nghiệp vụ
- Âm tự tạo bằng Web Audio (không file, không mạng) — công thức trong đầu `app/ambient.ts` (chép Mind).
- File nhạc chỉ mở bằng object URL trong trình duyệt: **không tải lên đâu, Firestore không lưu tên bài** (anh yêu cầu).
- Định dạng nhận: theo MIME `audio/*` hoặc đuôi mp3 / m4a / aac / ogg / oga / opus / wav / flac / webm (`isAudioFile`).
- Trình duyệt chặn tự phát âm → chỉ phát sau cú bấm.

## Dữ liệu
| Dữ liệu | Lưu ở đâu | Khóa / đường dẫn | Ghi chú |
|---|---|---|---|
| Âm chọn, âm lượng, hẹn giờ, cách phát | localStorage | `fh.ambient` | |
| Thư mục nhạc đã nhớ | IndexedDB | `fh-music` / `kv` / `dir` | chỉ handle thư mục, không chép file |

## Mã nguồn
| File | Vai trò |
|---|---|
| `src/app/ambient.ts` | máy phát (Web Audio + thẻ audio + danh sách) |
| `src/app/AmbientButton.tsx` | nút + bảng điều khiển, `AmbientInline` |
| `src/lib/ambient.ts` | hàm thuần: âm lượng, hẹn giờ, sắp bài, bài kế |

## Kiểm thử
- `lib.test.ts` (ambient: sắp bài, bài kế theo 3 cách phát, nhận đuôi file). Tay: bật Mưa → nút có vạch nhảy, phát tiếp khi chuyển trang.

## Giới hạn & việc còn lại
- Chưa thử phần chọn file / thư mục (hộp thoại của hệ điều hành, không tự động được) — anh thử tay.

## Lịch sử
| Ngày | Phiên bản | Thay đổi |
|---|---|---|
| 14/12/2026 | 0.1.0 | Bản đầu |
