# Khung app, linh vật, điều hướng

> Mã: `FH-000` · PRD: [000-khoi-tao](../product/prd/000-khoi-tao.md) · Cập nhật: 14/12/2026 · Trạng thái: Đang làm

## Mục đích
Vỏ chung của mọi trang: thanh trên, điều hướng, màn tải, linh vật chấm, nút chuyển ứng dụng FoxGo.

## Cách dùng / hành vi
- Máy tính: thanh trên có chấm + "SứcKhỏe" (về Hôm nay; anh bỏ chữ "Fox." 14/12/2026), 6 trang (Hôm nay, Kegel,
  Meditation, Vận động, Tập trung, Nhật ký), viên đồng hồ Tập trung khi đang chạy, nút tai nghe (nhạc), nút chuyển ứng dụng,
  bánh răng Cài đặt, tài khoản (Lịch sử tập, Đăng xuất).
- Trang đang mở trên thanh trên: chữ đậm + **vạch mảnh 2px gradient màu nhấn** (mờ hai đầu) dưới chữ, rê chuột hiện vạch
  nhạt (anh chọn 14/12/2026, thay nền viên thuốc xám).
- Màn hẹp (≤ 860px — 6 trang không vừa thanh trên; anh báo chữ chồng 14/12/2026): 5 trang ở thanh dưới (Hôm nay, Kegel, Meditation, Vận động, Tập trung — Nhật ký vào menu
  tài khoản, PRD-001); 860–1080px chữ thanh trên nhỏ lại, thiếu chỗ thì cuộn ngang (không đè nút). ≤ 400px ẩn chữ: thanh trên chỉ còn chấm, thanh dưới chỉ còn icon (tên đọc qua `aria-label`).
- Bề ngang như Fox.TàiChính / FoxGo Mind: nội dung và thanh trên rộng tới 1680px (màn lớn hơn mới căn giữa), lề trên
  24px, hai bên `--page-pad` = `clamp(16px, 3vw, 56px)` — rộng hơn Mind (16–32px) vì anh muốn thêm lề (anh báo trang co lại 1080px 14/12/2026).
- Màn tải: chấm "thở" + "SứcKhỏe", giữ tới 1,6 giây kể từ lúc mở (`lib/intro.ts`), giảm chuyển động thì vào ngay.
- Trang ngoài Hôm nay nạp lười; vào trang mờ → rõ 0,32 giây.

## Quy tắc nghiệp vụ
- Hash route (`lib/route.ts`), đường lạ → Hôm nay. Thứ tự trang = `NAV`. Tên tab / manifest / điều khiển nhạc = "Sức khỏe" (anh đổi 14/12/2026, bỏ "Fox."); nút chuyển ứng dụng FoxGo vẫn theo
  tên chung của hệ sinh thái.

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
