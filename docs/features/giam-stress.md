# Giảm stress — Bình tĩnh một chạm, thả lỏng cơ, quét cơ thể, 5-4-3-2-1

> PRD: [PRD-002](../product/prd/002-giam-stress.md) · Mã: FH-002 · Trạng thái: Đang chạy (test)

## Làm gì
Cho người đang căng thẳng một lối vào **một chạm** (Bình tĩnh), và 3 bài giảm stress không dựa vào hơi thở. Có thể
ghi mức căng thẳng trước / sau để biết bài nào hợp với mình.

## Hành vi
- **Bình tĩnh** — mở bằng nút trái tim trên thanh trên (mọi trang), thẻ "Đang căng thẳng?" ở Hôm nay, hoặc phím `B`
  (không bắt khi đang gõ chữ / giữ Ctrl, Alt, Cmd):
  - Màn phủ toàn màn hình nền tối, quả cầu xanh ngọc (không đỏ), thở hộp 4-4-4-4 × 8 vòng = 2 phút **chạy ngay**.
  - Mỗi vòng một câu trấn an (10 câu mình tự viết, `CALM_LINES`).
  - Hết giờ: "Thấy đỡ hơn chưa?" + "Thêm 2 phút" (cộng dồn vào cùng phiên) + "Xong" + lưu ý an toàn.
  - Esc / nút X thoát bất cứ lúc nào. Phiên ≥ 30 giây (hoặc đã xong một lượt) được lưu `meditate · calm`.
- **Meditation → chế độ "Thả lỏng"** (Segmented thứ 3, nạp lười):
  - *Thả lỏng cơ* (~6 phút): mở đầu 20 giây → 12 nhóm từ bàn chân lên trán, mỗi nhóm "Tiếp: …" 5 giây → **Siết**
    5 giây → **Thả** 15 giây → kết 40 giây toàn thân. Âm báo khi siết / thả, rung khi siết. Nút ⟩ "Bỏ qua nhóm này"
    (vùng đau / chấn thương); thời gian nhảy qua không tính vào phiên.
    *Khác PRD:* PRD ghi ~8 phút; 12 × 25 giây + mở / kết ra 6 phút — đủ, không kéo thêm cho tròn số.
  - *Quét cơ thể 5 / 10 phút*: 10 vùng chia đều (30 / 60 giây), chuông nhẹ khi đổi vùng, 3 tiếng khi xong.
  - *5-4-3-2-1*: 5 bước bấm Tiếp / Quay lại, biểu tượng mắt · tay · tai · mũi · miệng (SVG tự vẽ, không emoji);
    ô "ghi nhanh" **không lưu** chữ gõ.
  - Hình người chính diện (`BodyMap`): vùng đang tập sáng màu nhấn; siết → đậm + co nhẹ; giảm chuyển động → chỉ
    đổi màu.
- **Mức căng thẳng 1–5** (Thư thái · Hơi căng · Căng thẳng · Rất căng · Quá tải), tùy chọn:
  - Trước bài: hàng 5 nút dưới nút Bắt đầu (bấm lại để bỏ chọn). Sau bài: màn "Giờ bạn thấy thế nào?" + "Bỏ qua,
    lưu luôn" — phiên chỉ lưu sau câu trả lời này; rời trang / đổi bài trước khi trả lời → lưu luôn, không có "sau".
  - Lịch sử: "· căng thẳng 4 → 2" cạnh phiên. Cột phải Meditation (chế độ Thả lỏng): trung bình trước → sau theo bài,
    chỉ hiện bài có **≥ 3** phiên ghi đủ cả hai (ít hơn dễ gây hiểu nhầm).
- Tất cả tính vào mục tiêu Meditation (phút) và chuỗi ngày; không thêm mục tiêu.

## Dữ liệu
| Ở đâu | Gì |
|---|---|
| `users/{uid}/sessions/{id}` | `kind: 'meditate'`, `exercise` ∈ `calm` · `pmr` · `scan5` · `scan10` · `ground`; thêm `stressBefore?`, `stressAfter?` (số nguyên 1–5) |
| `firestore.rules` | `optInt(…, 'stressBefore' / 'stressAfter', 1, 5)` — **cần deploy rules trước bản app** |

Không lưu chữ gõ ở 5-4-3-2-1. Mức căng thẳng là dữ liệu sức khỏe tinh thần — chỉ ở tài khoản của anh.

## Code
| File | Vai trò |
|---|---|
| `src/lib/relax.ts` (+ test) | dữ liệu bài, `pmrProgram`, `scanProgram`, `stressDrops`, `RELAX_NAMES`, lưu ý an toàn |
| `src/components/BodyMap.tsx` | hình người chia 12 vùng |
| `src/features/breath/RelaxTrainer.tsx` | chế độ Thả lỏng + hàng chọn mức căng thẳng |
| `src/features/calm/CalmOverlay.tsx` | màn Bình tĩnh |
| `src/app/calmStore.ts` | cờ mở / đóng; `Root.tsx` CalmHost gắn màn + phím B |
| `src/app/useRhythm.ts` | thêm `seek` / `skippedMs` cho "Bỏ qua nhóm này" |

## An toàn
Lưu ý ở cuối trang (chế độ Thả lỏng) và cuối màn Bình tĩnh: không thay tư vấn y tế; căng thẳng / mất ngủ / buồn chán
trên 2 tuần → gặp bác sĩ, chuyên gia tâm lý; ý nghĩ làm hại bản thân hoặc khẩn cấp → gọi 115. Thả lỏng cơ: siết vừa
sức, không nín thở, bỏ qua vùng đau; mang thai bỏ nhóm bụng (ghi trong lời nhắc).

## Lịch sử thay đổi
| Ngày | Phiên bản | Thay đổi |
|---|---|---|
| 14/12/2026 | 0.3.0 | Bản đầu (PRD-002) |
