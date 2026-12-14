# Vận động — thể dục, cơ bụng, giãn cơ

> Mã: `FH-001` · PRD: [001-van-dong](../product/prd/001-van-dong.md) · Cập nhật: 14/12/2026 · Trạng thái: Đang làm

## Mục đích
Bài tập tại nhà 5–10 phút, không dụng cụ, nhìn hình động là biết làm, có đồng hồ dẫn từng động tác như Kegel.

## Cách dùng / hành vi
- Trang `#/van-dong` (thanh trên; điện thoại: ô thứ 4 thanh dưới — Nhật ký chuyển vào menu tài khoản).
- **Buổi tập** (chọn mức Dễ / Vừa, nhớ trên máy): Cơ bụng 7 phút · Toàn thân 10 phút · Sáng dậy 5 phút · Giãn cơ văn
  phòng 5 phút. Bấm nút tròn → màn tập thay chỗ danh sách.
- **Màn tập:** Chuẩn bị 5 giây → Tập (đếm ngược) → Nghỉ ("Tiếp theo: …" + hình động tác kế) → … Âm báo: vào Tập
  880 Hz + rung, vào Nghỉ 440 Hz, 3-2-1 trước mỗi lần đổi, xong "ting ting". Nút Kết thúc · Quay lại · Tạm dừng ·
  Bỏ qua. Phím: Space tạm dừng / tiếp, ← → chuyển bước. Giữ màn hình sáng (Wake Lock) khi đang chạy.
- **Thư viện 24 động tác** (8 Bụng · 8 Chân · mông · 8 Giãn cơ), lọc theo nhóm. Thẻ: hình động, nhóm, liều gợi ý, Làm
  đúng (3), Lỗi hay gặp (2), bản dễ hơn / lưu ý. Nút **Tập** = tập lẻ: theo liều (bài tính lần hiện "Làm N lần" + nút
  Xong, bài giữ đếm giờ — hai bên cộng gộp), nghỉ 30 giây giữa các hiệp; mức Dễ bớt 1 hiệp, liều còn ~70%.
- Bên phải: phút vận động hôm nay / mục tiêu, biểu đồ 7 ngày, lưu ý an toàn.
- Hôm nay có vòng thứ 4 "Vận động" (mặc định 10 phút, sửa được); Lịch sử có số phút vận động 30 ngày.

## Hình động
- Tự vẽ, không ảnh ngoài: mỗi động tác = 2 tư thế ghi bằng **góc khớp**; `placeMove` tính tọa độ từ độ dài xương cố
  định → mọi hình cùng tỉ lệ, test bắt lỗi méo. Thêm động tác = thêm dữ liệu trong `lib/moves.ts`.
- SVG nội tuyến, SMIL `<animate>`: dừng 20% ở mỗi tư thế, chuyển êm. Gần = màu chữ, xa = mờ, cơ đang làm = màu nhấn.
- Giảm chuyển động / đang nghỉ / tạm dừng → hình đứng yên ở tư thế B.

## Quy tắc nghiệp vụ
- Bước Tập trong buổi có sẵn luôn tính giờ (kể cả động tác tính lần: làm đều trong 40 giây); động tác hai bên → "Đổi
  bên giữa chừng".
- Ghi phiên `kind: 'move'`, `exercise` = mã buổi hoặc `one:<mã động tác>`, `reps` = số động tác đã làm. Xong hết →
  `done` (tính chuỗi ngày); dừng / rời trang ≥ 30 giây → "chưa xong".
- Không dùng máy nhịp lặp đều (`lib/rhythm.ts`) vì bước tính lần phải chờ người bấm; đếm giờ cùng kiểu
  `performance.now()` trừ lúc tạm dừng.
- Chữ hướng dẫn tự viết (không chép openGym / nguồn khác — AGPL, ảnh có bản quyền). Không hứa giảm cân, không chẩn đoán.

## Dữ liệu
| Dữ liệu | Lưu ở đâu | Khóa / đường dẫn | Ghi chú |
|---|---|---|---|
| Phiên | Firestore | `sessions` `kind: 'move'` | rules nhận `move` (đẩy rules trước khi deploy app) |
| Mục tiêu | Firestore | `settings/main.goals.moveMin` | mặc định 10, 2–120 |
| Mức Dễ / Vừa | localStorage | `fh.move` | `easy` / `normal` |

## Mã nguồn
| File | Vai trò |
|---|---|
| `src/lib/moves.ts` | 24 động tác, tư thế, `placeMove` (hình học) |
| `src/lib/routines.ts` | 4 buổi, dựng bước (`routineSteps`, `singleSteps`), lưu ý an toàn |
| `src/components/MoveFigure.tsx` | vẽ hình động |
| `src/features/move/MovePage.tsx` | trang |
| `src/features/move/WorkoutPlayer.tsx` | màn tập |

## Kiểm thử
- `moves.test.ts`: 24 động tác / 8 mỗi nhóm, độ dài xương không đổi, hai tư thế cùng số điểm và nằm trong khung, chữ
  liều, buổi dùng động tác có thật, bước Cơ bụng 7 phút, tập lẻ, phiên vào mục tiêu.
- Tay (:5178): 24 hình ở cả 2 tư thế; Cơ bụng 7 phút: Chuẩn bị → Tập 40 → Nghỉ "Tiếp theo: Plank cẳng tay" → Xong;
  tập lẻ Gập bụng "Làm 12 lần" → Xong → Nghỉ 30; phiên hiện ở Hôm nay, chuỗi ngày tăng; 375px không tràn.

## Giới hạn & việc còn lại
- Tự soạn buổi tập (v0.3). Không đếm số lần thực tế, không calo.
- Chưa thử trên điện thoại thật (âm, rung, Wake Lock).

## Lịch sử
| Ngày | Phiên bản | Thay đổi |
|---|---|---|
| 14/12/2026 | 0.2.0 | Bản đầu (PRD-001) |
