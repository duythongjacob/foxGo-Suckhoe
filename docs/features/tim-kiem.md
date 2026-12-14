# Tìm kiếm toàn cục (Ctrl+K)

> Mã: `FH-012` · PRD: [007-tim-kiem](../product/prd/007-tim-kiem.md) · Cập nhật: 14/12/2026 · Trạng thái: Đang làm

## Mục đích
Một ô tìm cho mọi bài tập, trang, việc làm ngay và ghi chú Nhật ký — chép cách làm bảng lệnh Ctrl+K của FoxGo Work
(`../../../FoxGo_Work/docs/features/tim-kiem.md`).

## Cách dùng / hành vi
- Mở: **Ctrl+K** (⌘K trên Mac), phím **/** khi không đang gõ chữ, hoặc nút **kính lúp** trên thanh trên.
- Chưa gõ: nhóm Làm ngay + Trang. Gõ: kết quả chia nhóm Làm ngay · Trang · Kegel · Thở & thiền · Thả lỏng · Động tác ·
  Buổi tập · Nhật ký; chữ mờ bên phải = mô tả / liều tập / đoạn ghi chú (điện thoại ẩn).
- ↑ ↓ chọn, Enter mở, Esc đóng; rê chuột chọn, bấm mở. Không thấy → gợi ý từ khác.
- Mở thẳng: Kegel / thở / thả lỏng chọn sẵn bài; động tác / buổi tập cuộn tới thẻ + nháy viền; ghi chú mở Nhật ký đúng
  ngày. Làm ngay: Bình tĩnh, Nghỉ mắt 30 giây / 2 phút, Uống 1 ly (lưu ngay), Bắt đầu tập trung (chạy + mở trang).

## Quy tắc nghiệp vụ
- So không dấu (`normalize`: bỏ dấu, đ → d, chữ thường), **mọi từ** gõ phải có trong tên + mô tả + từ đồng nghĩa.
- Tối đa 5 kết quả mỗi nhóm; trong nhóm, tên bắt đầu bằng chữ gõ đứng trước. Ghi chú: mới nhất trước.
- Tham số trên hash chỉ đổi bài khi đang không tập dở (Kegel / thở); Nhật ký không mở ngày sau hôm nay.

## Dữ liệu
Không lưu gì. Ghi chú tìm trong Nhật ký 90 ngày đã tải (UserProvider), không gửi đi đâu.

## Mã nguồn
| File | Vai trò |
|---|---|
| `src/lib/search.ts` (+ `search.test.ts`) | `normalize`, `matchesAll`, chỉ mục tĩnh, `journalHits`, `search` |
| `src/app/SearchPalette.tsx` | hộp tìm (nạp lười ở `Root.tsx` › `SearchHost`) |
| `src/app/searchStore.ts` | mở / đóng + phím tắt Ctrl+K, `/` |
| `src/app/hooks.ts` | `hashParam`, `useHashParam` — đọc `?bai=`, `?dong=`, `?ngay=` |
| `src/features/{kegel,breath,move,journal}/…` | nhận tham số, chọn bài / cuộn / đổi ngày |

## Kiểm thử
- `search.test.ts`: không dấu, mọi từ, chỉ mục đủ nhóm + khóa không trùng, "nuoc" / "binh tinh" lên đầu, plank /
  kegel / quét cơ thể, giới hạn mỗi nhóm, ghi chú + đoạn trích.
- Tay (14/12/2026, `dev:test`): kính lúp → gõ "tho" thấy 4 nhóm; `#/van-dong?dong=plank` cuộn tới thẻ Plank.

## Giới hạn & việc còn lại
- Chưa tìm Lịch sử phiên, chưa có lệnh cài đặt (sáng / tối, nhạc…).

## Lịch sử
| Ngày | Phiên bản | Thay đổi |
|---|---|---|
| 14/12/2026 | 0.2.0 | Bản đầu |
