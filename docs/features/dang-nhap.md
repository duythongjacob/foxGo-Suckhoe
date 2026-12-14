# Đăng nhập & đồng bộ

> Mã: `FH-000` · PRD: [000-khoi-tao](../product/prd/000-khoi-tao.md) · Cập nhật: 14/12/2026 · Trạng thái: Đang làm

## Mục đích
Tập trên điện thoại, máy tính vẫn thấy đúng — dữ liệu theo tài khoản Google.

## Cách dùng / hành vi
- Nút Đăng nhập (Google) trên thanh trên. Chưa đăng nhập vẫn tập được: phiên lưu tạm trên máy, đăng nhập xong tự đẩy
  lên. Nhật ký cần đăng nhập.
- Môi trường test (`npm run dev:test`, :5178): người dùng giả "Thử Nghiệm An", dữ liệu mẫu 21 ngày, chữ "Test" cạnh logo.

## Quy tắc nghiệp vụ
- Firestore rules: chỉ chủ `uid` đọc / ghi, kiểm tra kiểu + giới hạn (`app/firestore.rules`); còn lại từ chối.
- Phiên tập chỉ tạo / đọc / xóa (không sửa).

## Dữ liệu
| Dữ liệu | Lưu ở đâu | Khóa / đường dẫn | Ghi chú |
|---|---|---|---|
| Phiên chờ đẩy | localStorage | `fh.pending` | xóa sau khi đẩy |
| Dữ liệu test | localStorage | `fh.demo` | chỉ môi trường test |

## Mã nguồn
| File | Vai trò |
|---|---|
| `src/app/UserProvider.tsx` | đăng nhập, nghe dữ liệu, addSession, saveJournal, saveGoals |
| `src/data/firebaseSource.ts`, `demoSource.ts`, `source.ts` | nguồn dữ liệu |

## Kiểm thử
- Tay (bản thật, sau khi có Firebase): đăng nhập 2 máy, tập trên một máy → máy kia cập nhật.

## Giới hạn & việc còn lại
- Project `foxgo-suckhoe` anh tạo 14/12/2026. Cần bật Google trong Authentication + tạo Firestore + `npm run deploy:rules` (BAO_TRI.md) thì đăng nhập / lưu mới chạy.

## Lịch sử
| Ngày | Phiên bản | Thay đổi |
|---|---|---|
| 14/12/2026 | 0.1.0 | Bản đầu |
