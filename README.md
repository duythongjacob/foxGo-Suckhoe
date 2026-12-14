# Fox.SứcKhỏe (FoxGo Health)

Tập vài phút mỗi ngày có hướng dẫn: Kegel, thở & thiền, tập trung (Pomodoro), nhạc thư giãn (âm tự tạo hoặc nhạc trên
máy), nhật ký sức khỏe. Thuộc hệ sinh thái FoxGo (mã `FH`). App chỉ hỗ trợ tập luyện, không thay thế tư vấn y khoa.

- Đăng nhập Google, lưu phiên tập + nhật ký: Firebase project `foxgo-suckhoe` (Auth + Firestore) (anh tạo 14/12/2026).
- Bản web: Firebase Hosting → https://foxgo-suckhoe.web.app (sau khi deploy lần đầu).

**Trạng thái:** đang code v0.1 (PRD-000 duyệt 14/12/2026) — xem `docs/product/prd/000-khoi-tao.md`.

## Chạy (sau khi có code v0.1)
| Cách | Lệnh | Địa chỉ | Dữ liệu |
|---|---|---|---|
| Bản thật trên máy | `start_app.bat` (hoặc `cd app && npm run dev`) | http://localhost:5177 | Firebase thật |
| Môi trường test | `start_test.bat` (hoặc `npm run dev:test`) | http://localhost:5178 | Người dùng giả, localStorage |

## Tài liệu
`CLAUDE.md` (quy ước) · `docs/product/` (ROADMAP, PRD) · `docs/features/` (từng tính năng, viết cùng code) ·
phác thảo `../docs/apps/fox-suckhoe.md`.
