# Phong cách Fox.SứcKhỏe

> Theo phong cách "Biên tập tĩnh" của FoxGo Muse trên nền "Cognitive Minimalism" của FoxGo Mind
> (`../../docs/DESIGN_SYSTEM.md`). Riêng **thẻ tập** (quả cầu nhịp) giữ nền tối như artifact Kegel để mắt chỉ nhìn
> quả cầu.

## 1. Tinh thần
- **Yên, không thúc ép**: chữ là trung tâm, thẻ phẳng viền mảnh, không bóng.
- **Một màu nhấn**: đỏ hồng `--app-accent` (`#e11d48` / tối `#fb7185`) chỉ cho chấm linh vật, chữ "SứcKhỏe" ở logo,
  vòng tiến độ, quả cầu, cột "đạt mục tiêu". Link, nút chính, mục đang chọn dùng màu mực `--primary`. Màu nghỉ
  (Tập trung, thở) `--rest`.
- **Chuyển động có nghĩa**: quả cầu phồng / xẹp đúng nhịp bài tập; chấm "thở" ở trang chủ. Không gì khác lặp mãi.

## 2. Màu (token `app/src/styles/global.css`; AntD: bảng `COLORS` trong `app/src/app/Root.tsx` — sửa cả hai)
| Token | Dùng cho |
|---|---|
| `--primary` | chữ đậm, nút chính, mục đang chọn |
| `--app-accent` / `--app-accent-soft` | linh vật, vòng mục tiêu, quả cầu, chip chuỗi ngày |
| `--rest` | pha nghỉ (Tập trung), chấm phiên thở / thiền |
| `--warn` | mục "Khi nào nên gặp bác sĩ", vượt giới hạn tập trung |
Màu nhấn đổi được trong Cài đặt (6 màu, `lib/settings.ts` ACCENTS).

## 3. Thành phần chuẩn
| Thành phần | Quy tắc | Code |
|---|---|---|
| Logo | chấm 30px + "**SứcKhỏe**" màu nhấn (không "Fox.") | `app/TopBar.tsx` |
| Đầu trang | h1 + một câu dẫn + chỗ cho nút bên phải | `components/PageHeader.tsx` |
| Thẻ tập | nền tối `#121826`, vòng tiến độ 3px, quả cầu gradient đỏ, nút Bắt đầu tròn dài màu nhấn | `components/RhythmStage.tsx`, `.fh-trainer` |
| Biểu đồ 7 ngày | cột đậm = đạt mục tiêu, nhạt = có tập, xám = chưa | `components/WeekBars.tsx` |
| Lưu ý an toàn | một dòng xám nhỏ, chỉ ở trang cần (Thở & Thiền, Nhật ký) | `components/MedicalNote.tsx` |
| Trạng thái rỗng | chấm 64px + 1 câu + 1 hành động | `components/EmptyState.tsx` |
| Thanh dưới (điện thoại) | 5 trang chính, icon + chữ, trang hiện tại màu nhấn | `app/Root.tsx` BottomNav |

## 4. Giọng văn & truy cập
- Xưng "bạn", câu ngắn, khích lệ nhẹ ("Sắp xong rồi!"). Không hứa hẹn kết quả y khoa, không chẩn đoán.
- Nút chỉ có icon luôn có `aria-label`; chữ pha trong quả cầu là `aria-live="polite"`; linh vật `aria-hidden`.
- Kiểm tra mỗi màn: sáng + tối, 375px không tràn ngang, giảm chuyển động (quả cầu đổi cỡ ngay, không trượt).
