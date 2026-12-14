# PRD-004: Nghỉ mắt 20-20-20 — gắn vào pha nghỉ của Tập trung

| | |
|---|---|
| Mã | FH-003 |
| Trạng thái | Đã duyệt 14/12/2026 (mặc định cả 4 câu hỏi mở) — đang làm, nhánh `feature/FH-003-nghi-mat` |
| Người duyệt | Anh (Product Owner) |
| Ngày | 2026-12-14 |

## 1. Vấn đề
Nhìn màn hình liên tục làm mắt mỏi, khô, mờ tạm thời (mỏi mắt kỹ thuật số). Trang Tập trung đã có pha nghỉ và thẻ
gợi ý "rời màn hình", nhưng:
- Gợi ý chỉ là chữ — không có gì dẫn mắt làm đúng (nhìn xa bao lâu, chớp mắt).
- Pha tập trung mặc định 25 phút, dài hơn mốc 20 phút của quy tắc 20-20-20; ai đặt 45–50 phút càng ít nghỉ mắt.
- Không biết hôm nay đã cho mắt nghỉ mấy lần.

## 2. Mục tiêu & chỉ số thành công
- Mỗi lần vào pha nghỉ có sẵn bài **nghỉ mắt 20 giây** bắt đầu bằng 1 chạm, chạy hết không cần chạm thêm.
- Tùy chọn nhắc giữa pha tập trung dài (mỗi 20 phút) — nhắc nhẹ, **không dừng đồng hồ tập trung**.
- Hôm nay / Tập trung hiện "Đã nghỉ mắt N lần".

## 3. Phạm vi
**Trong phạm vi (v0.2):**
1. **Thẻ "Nghỉ mắt 20-20-20"** trên trang Tập trung khi đang ở pha nghỉ (ngắn hoặc dài), đặt trên thẻ gợi ý nghỉ.
   Bấm "Bắt đầu" → màn toàn màn hình tối dịu (như màn Bình tĩnh): "Nhìn ra xa khoảng 6 mét — cửa sổ, cuối phòng" +
   vòng đếm ngược **20 giây**, chuông nhẹ lúc bắt đầu và kết thúc; xong → "Chớp mắt chậm 10 lần" (~10 giây, có hình
   mắt chớp theo nhịp) → tự đóng. Esc / X thoát bất cứ lúc nào.
2. **Bài dài hơn cho nghỉ dài** (tùy chọn trong thẻ, "Nghỉ mắt 2 phút"): nhìn xa 20 giây → chớp chậm → nhắm mắt thả
   lỏng 30 giây → đảo mắt chậm (trên – dưới – trái – phải, 4 vòng) → nhìn xa lần nữa. Chạy trên máy nhịp
   (`lib/rhythm.ts`), mỗi bước có nhãn + hình mắt đơn giản.
3. **Nhắc giữa phiên tập trung** — công tắc trong cài đặt Tập trung "Nhắc nghỉ mắt mỗi 20 phút" (*mặc định tắt*):
   khi bật và pha tập trung ≥ 30 phút, tới mốc 20 / 40 / 60 phút → chuông rất nhẹ + lời nhắc góc màn hình "Nhìn xa 20
   giây nhé" có nút "Bắt đầu" (mở màn 20 giây, đồng hồ tập trung **vẫn chạy**). Không nhắc khi tab đang ẩn quá 1 phút
   (người dùng đã rời máy).
4. **Đếm số lần**: mỗi lần làm hết bài (hoặc ≥ 15 giây nhìn xa) cộng 1 vào `fh.eyes.log` (trên máy, theo ngày). Trang
   Tập trung và thẻ Hôm nay hiện "Đã nghỉ mắt 6 lần hôm nay".
5. **Lối vào riêng**: thẻ nhỏ "Nghỉ mắt 20 giây" ở Hôm nay — dùng được cả khi không chạy Tập trung.

**Ngoài phạm vi:** nhắc theo giờ khi không chạy Tập trung (thuộc FH-004 Nhắc nhở), đo khoảng cách mặt – màn hình
bằng camera, chế độ lọc ánh sáng xanh, bài tập "chữa" cận thị / loạn thị.

## 4. User stories
- Là người ngồi máy tính cả ngày, tôi muốn mỗi giờ nghỉ có bài 20 giây dẫn mắt nhìn xa, không phải tự nhớ.
- Là người đặt phiên tập trung 50 phút, tôi muốn được nhắc nhìn xa giữa chừng mà không mất mạch làm việc.
- Là người hay khô mắt, tôi muốn được nhắc chớp mắt chậm.
- Là người muốn thấy thói quen, tôi muốn biết hôm nay đã cho mắt nghỉ mấy lần.

## 5. Yêu cầu chi tiết & thiết kế
**Dữ liệu bài** (`src/lib/eyes.ts`, hàm thuần + test):
```
EYE_QUICK  RhythmProgram   nhìn xa 20 s → chớp chậm 10 s                         (~30 giây)
EYE_LONG   RhythmProgram   nhìn xa 20 s → chớp 10 s → nhắm 30 s → đảo mắt 4 vòng → nhìn xa 20 s   (~2 phút)
eyeNudgeDue(focusState, now, lastNudgeAt) → boolean   mốc 20/40/60 phút trong pha tập trung ≥ 30 phút
cleanEyesLog(v) → { 'YYYY-MM-DD': số lần }
```
**Thành phần**: `features/eyes/EyeBreakOverlay.tsx` (màn toàn màn hình, dùng lại khung của `calm/CalmOverlay.tsx`),
`components/EyeIcon.tsx` (hình mắt SVG nét mảnh: mở / chớp / nhắm / nhìn hướng). Nhắc giữa phiên đặt trong
`app/FocusTimer.tsx` (đã chạy mỗi giây). Giảm chuyển động → mắt không chớp động, chỉ đổi chữ.

**Dữ liệu lưu**:
| Dữ liệu | Lưu ở đâu | Khóa | Ghi chú |
|---|---|---|---|
| Số lần nghỉ mắt theo ngày | localStorage | `fh.eyes.log` | chỉ trên máy, như `fh.focus.log` |
| Công tắc nhắc giữa phiên | localStorage | `fh.focus.settings` thêm `eyeNudge: boolean` | `cleanSettings` mặc định `false` |

**Không** ghi phiên Firestore (20 giây quá ngắn, không tính phút tập / chuỗi ngày) → không đổi `firestore.rules`.

**Giao diện**: màu dịu xanh `--rest` (như pha nghỉ), không dùng đỏ nhấn; chữ lớn đọc được từ xa; giữ màn hình sáng
trong bài; nhạc thư giãn đang phát thì vẫn phát.

## 6. Tiêu chí nghiệm thu
- [ ] Vào pha nghỉ → thẻ Nghỉ mắt hiện; 1 chạm → 20 giây nhìn xa + 10 giây chớp → tự đóng, số lần +1.
- [ ] Bài 2 phút đủ 5 bước, hình mắt đúng bước, âm báo đổi bước.
- [ ] Bật "Nhắc nghỉ mắt", pha tập trung 50 phút → nhắc lúc 20 và 40 phút; đồng hồ tập trung không dừng; tắt → không
      nhắc; pha < 30 phút → không nhắc.
- [ ] Tab ẩn lâu → không dồn nhiều lời nhắc khi quay lại.
- [ ] Hôm nay và Tập trung hiện đúng số lần trong ngày; sang ngày mới về 0.
- [ ] Esc / X thoát; sáng / tối, 375px, giảm chuyển động đúng; không cần mạng.
- [ ] Có lưu ý y khoa (mục 7); `npm run check` sạch (test `eyes.ts`, `cleanSettings`).

## 7. Rủi ro & bảo mật
- **Không phải điều trị.** Ghi ở thẻ và màn bài: mỏi mắt kéo dài, mờ mắt không hết sau nghỉ, đau mắt, đỏ mắt, nhìn
  đôi, chớp sáng / ruồi bay → nên đi khám bác sĩ mắt. App không chữa cận / loạn thị.
- Đảo mắt: chóng mặt → dừng, chỉ nhìn xa. Vừa phẫu thuật mắt → hỏi bác sĩ trước.
- Dữ liệu chỉ là số lần theo ngày, trên máy, không gửi đi đâu.
- **Nguồn** (ghi lại ở `docs/features/nghi-mat.md`): American Academy of Ophthalmology — quy tắc 20-20-20 và lời khuyên
  chớp mắt khi dùng máy tính; WHO / Bộ Y tế khuyến nghị nghỉ giải lao khi làm việc với màn hình. Chữ tự viết, không chép.

## 8. Kế hoạch release
v0.2.0 (cùng hoặc trước FH-010), nhánh `feature/FH-003-nghi-mat` → gộp `main` `--no-ff`. Không đổi rules → deploy
Hosting là đủ. Hoàn tác: Hosting Rollback; khóa localStorage mới, bản cũ bỏ qua.
Công sức ước lượng: nhỏ — `eyes.ts` + test (~1/4), màn bài + hình mắt (~1/2), nhắc giữa phiên + đếm (~1/4).

## Câu hỏi mở (mặc định nếu anh không đổi)
1. Nhắc giữa phiên tập trung — *mặc định: có, nhưng tắt sẵn*, anh tự bật trong cài đặt. Hay bật sẵn?
2. Bài mặc định khi bấm — *mặc định: 30 giây (nhìn xa + chớp)*; bài 2 phút là lựa chọn phụ, gợi ý khi nghỉ dài.
3. Số lần nghỉ mắt — *mặc định: chỉ trên máy, không đồng bộ*. Hay ghi phiên Firestore để thấy ở Lịch sử trên mọi máy?
4. Thẻ ở Hôm nay — *mặc định: có*. Hay chỉ trong trang Tập trung cho gọn?
