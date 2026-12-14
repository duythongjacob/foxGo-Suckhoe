# Khung app, linh vật, điều hướng

> Mã: `FH-000` · PRD: [000-khoi-tao](../product/prd/000-khoi-tao.md) · Cập nhật: 14/12/2026 · Trạng thái: Đang làm

## Mục đích
Vỏ chung của mọi trang: thanh trên, điều hướng, màn tải, linh vật chấm, nút chuyển ứng dụng FoxGo.

## Cách dùng / hành vi
- Máy tính: thanh trên có chấm + "SứcKhỏe" (về Hôm nay; anh bỏ chữ "Fox." 14/12/2026), 5 trang (Hôm nay, Kegel,
  Thở & Thiền, Tập trung, Nhật ký), viên đồng hồ Tập trung khi đang chạy, nút tai nghe (nhạc), nút chuyển ứng dụng,
  bánh răng Cài đặt, tài khoản (Lịch sử tập, Đăng xuất).
- Điện thoại (≤ 640px): 5 trang ở thanh dưới; ≤ 400px ẩn chữ, chỉ còn chấm.
- Màn tải: chấm "thở" + "SứcKhỏe", giữ tới 1,6 giây kể từ lúc mở (`lib/intro.ts`), giảm chuyển động thì vào ngay.
- Trang ngoài Hôm nay nạp lười; vào trang mờ → rõ 0,32 giây.

## Quy tắc nghiệp vụ
- Hash route (`lib/route.ts`), đường lạ → Hôm nay. Thứ tự trang = `NAV`. Tên tab / manifest vẫn "Fox.SứcKhỏe".

## Dữ liệu
| Dữ liệu | Lưu ở đâu | Khóa / đường dẫn | Ghi chú |
|---|---|---|---|
| Sáng / tối | localStorage | `fh.theme` | thiếu = theo máy |

## Mã nguồn
| File | Vai trò |
|---|---|
| `src/app/Root.tsx` | provider, Shell, BottomNav |
| `src/app/TopBar.tsx` | thanh trên |
| `src/lib/route.ts` | đường dẫn, NAV |
| `src/components/HealthDot.tsx` | linh vật chấm (CSS) |
| `src/app/preload.ts`, `index.html` | màn tải |

## Kiểm thử
- `lib.test.ts` (route, theme). Tay: 375px, sáng/tối, thanh dưới đánh dấu trang hiện tại.

## Giới hạn & việc còn lại
- Chưa đăng ký vào Manager / nút chuyển ứng dụng (trạng thái app) — làm khi anh nghiệm thu.

## Lịch sử
| Ngày | Phiên bản | Thay đổi |
|---|---|---|
| 14/12/2026 | 0.1.0 | Bản đầu |
