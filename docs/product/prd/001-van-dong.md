# PRD-001: Vận động — thể dục, cơ bụng, giãn cơ (có hình động)

| | |
|---|---|
| Mã | FH-001 (mở rộng từ "Giãn cơ văn phòng" trong ROADMAP) |
| Trạng thái | Đã duyệt (anh, 14/12/2026, giữ mọi mặc định ở Câu hỏi mở) — đang làm |
| Người duyệt | Anh (Product Owner) |
| Ngày | 2026-12-14 |

Hình xem thử: [`001-van-dong-hinh-thu.html`](001-van-dong-hinh-thu.html) — plank, gập bụng, squat (mở bằng trình
duyệt, có nút đổi sáng / tối).

## 1. Vấn đề
Anh hỏi (14/12/2026) app có bài thể dục, cơ bụng kèm hình ảnh không — v0.1 chưa có. Người bận ít khi ra phòng tập;
cần vài bài tập tại nhà 5–10 phút, không dụng cụ, **nhìn hình là biết làm** và có đồng hồ dẫn nhịp như Kegel. Tham khảo
openGym (github.com/DuarteSantos8/openGym): ý tưởng hay (thư viện động tác theo nhóm cơ, bài tính giờ / tính lần, giờ
nghỉ, báo động tác kế) nhưng **không dùng được hình** (bản quyền Gym visual, chỉ cấp cho openGym) và **không chép code /
chữ** (AGPL-3.0) → tự làm.

## 2. Mục tiêu & chỉ số thành công
- Từ Hôm nay bắt đầu một buổi tập trong ≤ 2 chạm; buổi chạy hết không cần chạm màn hình (trừ bài tính số lần).
- Mỗi động tác có hình động + 3 dòng "làm đúng" + 2 dòng "lỗi hay gặp" — người mới làm được không cần xem video.
- Phút vận động vào vòng mục tiêu Hôm nay và chuỗi ngày.

## 3. Phạm vi
**Trong phạm vi (v0.2):**
1. **Trang Vận động** `#/van-dong` (thêm vào thanh trang; điện thoại: thay ô "Nhật ký" ở thanh dưới bằng "Vận động",
   Nhật ký chuyển vào menu — xem câu hỏi 4).
2. **Thư viện ~24 động tác** (không dụng cụ, mức dễ – vừa), lọc theo nhóm:
   - *Bụng:* gập bụng, plank cẳng tay, plank nghiêng, nâng chân nằm, dead bug, bird-dog, leo núi (mountain climber),
     đạp xe nằm.
   - *Chân · mông · toàn thân:* squat, lunge, glute bridge, ngồi tựa tường (wall sit), nhón gót, jumping jack,
     chống đẩy gối, chống đẩy.
   - *Giãn cơ (gộp FH-001):* xoay cổ, kéo vai, mèo – bò, gập người trước, giãn cổ tay, giãn hông, xoay lưng ngồi,
     giãn bắp chân.
3. **Thẻ động tác:** hình động lớn, nhóm cơ (chip), mức, liều gợi ý ("10–15 lần × 3 hiệp" / "giữ 20–40 giây"),
   Làm đúng (3 bước), Lỗi hay gặp (2), lưu ý riêng nếu có (VD chống đẩy: đau cổ tay → chống nắm tay / chống gối).
4. **Buổi tập có sẵn** (dữ liệu, không cần tự soạn):
   - *Cơ bụng 7 phút* — 7 động tác × 40 giây làm / 20 giây nghỉ.
   - *Toàn thân 10 phút* — kiểu "7-minute workout" (12 động tác × 30 giây / 10 giây nghỉ; nguồn: Klika & Jordan,
     ACSM's Health & Fitness Journal 2013) chỉnh cho người mới, lặp 1 vòng rưỡi.
   - *Sáng dậy 5 phút* — giãn cơ + vận động nhẹ.
   - *Giãn cơ văn phòng 5 phút* — cổ, vai, lưng, cổ tay (FH-001 cũ).
   - Mỗi buổi chọn mức **Dễ / Vừa** (Dễ: làm ngắn hơn, nghỉ dài hơn; Vừa: như trên).
5. **Màn tập buổi:** hình động lớn của động tác hiện tại, tên, đếm ngược (bài tính giờ) hoặc "Làm 12 lần → bấm Xong"
   (bài tính lần), thanh tiến độ cả buổi, **giờ nghỉ có "Tiếp theo: …" + hình nhỏ**, Tạm dừng / Bỏ qua / Quay lại,
   âm báo 3-2-1 + rung, nhạc thư giãn, giữ màn hình sáng. Dùng **máy nhịp** sẵn có (mỗi động tác + nghỉ = một pha).
6. **Tập lẻ một động tác** từ thẻ: bấm "Tập" → 3 hiệp theo liều gợi ý, có nghỉ.
7. **Ghi phiên** `kind: 'move'` → Hôm nay có vòng thứ 4 "Vận động" (mặc định 10 phút/ngày), tính vào chuỗi ngày, Lịch
   sử, biểu đồ 7 ngày.

**Ngoài phạm vi:** tự soạn buổi tập (v0.3), tạ / dụng cụ, ghi số kg – số lần thực tế từng hiệp, sơ đồ cơ thể sáng
nhóm cơ, video / ảnh thật, kế hoạch theo tuần, đếm calo, đồng hồ đeo tay.

## 4. User stories
- Là người bận, tôi muốn bấm "Cơ bụng 7 phút" và được dẫn từng động tác, có giờ nghỉ, để không phải tự canh đồng hồ.
- Là người mới, tôi muốn nhìn hình động và 3 dòng hướng dẫn để biết làm squat đúng mà không xem video.
- Là dân văn phòng, tôi muốn 5 phút giãn cổ – vai – lưng giữa giờ làm.
- Là người đang giữ chuỗi ngày, tôi muốn buổi tập thể dục cũng được tính.

## 5. Yêu cầu chi tiết & thiết kế
**Hình động — tự vẽ, không ảnh ngoài:**
- Mỗi động tác = 2 tư thế (A ↔ B) ghi bằng **tọa độ khớp** của một hình người nét mảnh (đầu, vai, hông, gối, cổ
  chân, khuỷu, cổ tay), cùng độ dài xương cho mọi động tác (thân 30, đùi 22, cẳng chân 20, cánh tay 16 + 14 — đơn vị
  viewBox) → hình nhất quán, thêm động tác = thêm dữ liệu.
- Component `MoveFigure` vẽ SVG nội tuyến: tay / chân gần màu mực, phía xa xám nhạt, **nhóm cơ đang làm việc màu
  nhấn**, nét đứt "giữ thẳng" khi cần (plank). Chuyển tư thế bằng SMIL `<animate>`: dừng 20% ở mỗi tư thế, chuyển êm.
  Bài giữ (plank, wall sit) chỉ "thở" nhẹ.
- Màu đọc biến CSS → tự theo sáng / tối và màu nhấn trong Cài đặt. Giảm chuyển động → hiện tư thế B đứng yên.
- Dữ liệu `src/lib/moves.ts` (hàm thuần + test: số điểm A = B, độ dài xương không lệch > 1.5 đơn vị — bắt lỗi vẽ sai).
- Kiểu hình xem trong [`001-van-dong-hinh-thu.html`](001-van-dong-hinh-thu.html).

**Chữ hướng dẫn:** mình tự viết, ngắn, theo khuyến nghị phổ biến (WHO 2020: người lớn ≥ 150 phút vận động vừa / tuần
+ tập sức cơ ≥ 2 ngày / tuần — ghi nguồn ở trang). Không hứa giảm cân, không chẩn đoán.

**Dữ liệu (Firestore, đổi `firestore.rules`):**
```
users/{uid}/sessions/{id}   kind thêm 'move'; exercise = id buổi ('abs7', 'full10', 'morning5', 'office5') hoặc
                            'one:<id động tác>'; durationSec; reps? = số động tác đã làm; done
users/{uid}/settings/main   goals thêm moveMin (mặc định 10, 0–120)
```
Không lưu gì mới trên máy ngoài cài đặt mức Dễ / Vừa (`fh.move`).

**Code (dự kiến):** `src/lib/moves.ts` (động tác + tư thế), `src/lib/routines.ts` (buổi → RhythmProgram),
`src/components/MoveFigure.tsx`, `src/features/move/{MovePage,MoveCard,WorkoutPlayer}.tsx`; `totalsByDay` thêm
`moveSec`; Hôm nay thêm vòng thứ 4.

## 6. Tiêu chí nghiệm thu
- [ ] Trang Vận động: lọc Bụng / Chân · mông / Giãn cơ; mỗi thẻ có hình động chạy, nhóm cơ, liều, Làm đúng, Lỗi hay gặp.
- [ ] "Cơ bụng 7 phút" chạy hết: đúng 7 động tác, 40 giây / 20 giây nghỉ, giờ nghỉ hiện "Tiếp theo"; âm 3-2-1.
- [ ] Bài tính lần hiện "Làm N lần → Xong", bấm Xong mới sang nghỉ.
- [ ] Tạm dừng / Bỏ qua / Quay lại đúng; rời trang giữa chừng ≥ 30 giây → lưu "chưa xong".
- [ ] Xong buổi → Hôm nay vòng Vận động tăng, chuỗi ngày tính; Lịch sử có dòng "Cơ bụng 7 phút".
- [ ] Hình đúng ở sáng / tối, đổi màu nhấn đổi theo; giảm chuyển động → hình đứng yên.
- [ ] 375px: hình lớn, nút với tới bằng ngón cái; không tràn ngang.
- [ ] Không yêu cầu mạng nào để tải hình (tab Network trống khi mở trang).
- [ ] Mỗi buổi có lưu ý an toàn; `npm run check` sạch (có test `moves.ts`).

## 7. Rủi ro & bảo mật
- **Chấn thương:** bài chọn mức dễ – vừa, có bản dễ (chống gối, plank gối); lưu ý chung: khởi động, đau lưng / đau
  ngực / chóng mặt / khó thở → dừng; bệnh tim, huyết áp cao, mang thai, vừa mổ → hỏi bác sĩ trước. Không chẩn đoán.
- **Hình sai tư thế** làm người tập làm sai → mình đối chiếu mô tả kỹ thuật phổ biến, anh xem bản hình thử trước khi
  vẽ đủ 24; test độ dài xương.
- **Bản quyền:** không dùng hình / chữ / code openGym hay ảnh trên mạng; hình tự vẽ, chữ tự viết.
- Dữ liệu như phiên tập cũ (chỉ chủ tài khoản) — chỉ thêm `kind: 'move'` + `moveMin` vào rules.

## 8. Kế hoạch release
v0.2.0, nhánh `feature/FH-001-van-dong` sau khi v0.1 gộp `main`. Thử trên môi trường test (:5178, thêm phiên mẫu
`move`), rồi bản thật. Deploy rules trước khi deploy app (rules cũ chặn `kind: 'move'`). Hoàn tác: Hosting Rollback;
rules mới vẫn nhận dữ liệu cũ.
Công sức ước lượng: hình 24 động tác là phần lớn nhất (~1/2), trang + màn tập (~1/3), còn lại test + tài liệu.

## Câu hỏi mở (mặc định nếu anh không đổi)
1. Kiểu hình như bản xem thử (người nét mảnh, cơ đang làm tô màu)? — *mặc định: có*. Hay hình có khối (thân dày,
   đầu tròn lớn hơn) / hình cáo Fox tập?
2. Số động tác v0.2 — *mặc định ~24* như mục 3; hay làm 12 trước cho nhanh?
3. Mục tiêu Vận động riêng (vòng thứ 4, mặc định 10 phút) — *mặc định: có*; hay gộp vào "Thở & Thiền"?
4. Điện thoại: thanh dưới 5 ô — *mặc định:* Hôm nay · Kegel · Thở · Vận động · Tập trung, Nhật ký vào menu tài khoản
   (như Lịch sử); hay thanh dưới 6 ô (chật ở 375px)?
5. Tự soạn buổi tập — *mặc định để v0.3*.
