# PRD-002: Giảm stress — Bình tĩnh một chạm, thả lỏng cơ, quét cơ thể, 5-4-3-2-1

| | |
|---|---|
| Mã | FH-002 (gộp "Nút Bình tĩnh" FH-002 + "Thiền quét cơ thể" FH-007 trong ROADMAP) |
| Trạng thái | Đã duyệt 14/12/2026 (mặc định cả 5 câu hỏi mở) — đang làm, nhánh `feature/FH-002-giam-stress` |
| Người duyệt | Anh (Product Owner) |
| Ngày | 2026-12-14 |

## 1. Vấn đề
Anh hỏi (14/12/2026) app có bài giảm stress không. Hiện có thở hộp, 4-7-8, thở bụng, thiền hẹn giờ (Meditation), giãn
cơ văn phòng (Vận động) và nhạc thư giãn — nhưng:
- Lúc đang căng thẳng phải mở app → vào Meditation → chọn bài → bấm Bắt đầu: 3–4 chạm, đúng lúc khó tập trung nhất.
- Thiếu các bài giảm stress phổ biến không dựa vào hơi thở: **thả lỏng cơ tiến dần** (căng – thả từng nhóm cơ),
  **quét cơ thể**, **5-4-3-2-1** (kéo chú ý về hiện tại khi lo âu, bồn chồn).
- Không biết bài nào giúp được mình: không có cách tự ghi "trước / sau" mức căng thẳng.

## 2. Mục tiêu & chỉ số thành công
- Từ bất kỳ trang nào bắt đầu bài "Bình tĩnh" trong **1 chạm**; bài chạy không cần chạm thêm.
- 3 bài mới chạy hết bằng chữ + hình + âm báo, không cần nghe giọng đọc, không cần mạng.
- Người dùng tự thấy bài nào hợp: Lịch sử hiện mức căng thẳng trước → sau (nếu có ghi).

## 3. Phạm vi
**Trong phạm vi (v0.3):**
1. **Nút "Bình tĩnh"** — nút tròn nhỏ trên thanh trên (mọi trang) + thẻ lớn ở Hôm nay. Bấm → màn toàn màn hình
   tối, thở hộp 4-4-4-4 trong **2 phút** (quả cầu như Kegel), mỗi vòng một câu trấn an ngắn ("Bạn đang an toàn ở
   đây.", "Cảm xúc này sẽ qua."…). Esc / nút X để thoát; hết giờ → "Thấy đỡ hơn chưa?" + nút "Thêm 2 phút".
2. **Trang Meditation thêm chế độ "Thả lỏng"** (Segmented: Thở · Thiền · Thả lỏng) với 3 bài:
   - **Thả lỏng cơ tiến dần — 8 phút** (theo Jacobson, bản rút gọn 12 nhóm cơ): bàn chân → bắp chân → đùi → mông →
     bụng → bàn tay → cánh tay → vai → cổ → hàm → mắt → trán. Mỗi nhóm: **siết 5 giây** (khoảng 70% sức, không đau) →
     **thả 15 giây** cảm nhận khác biệt. Kết: 30 giây thở chậm toàn thân.
   - **Quét cơ thể — 5 / 10 phút**: chú ý lần lượt từng vùng từ đỉnh đầu xuống bàn chân (10 vùng), chỉ quan sát,
     không cần thay đổi gì; đổi vùng có chuông nhẹ.
   - **5-4-3-2-1 — khoảng 2 phút**: từng bước "Nhìn quanh, gọi tên 5 thứ bạn thấy" → 4 thứ chạm được → 3 âm thanh
     → 2 mùi → 1 vị; mỗi bước bấm "Tiếp" (không đếm giờ, có thể ghi nhanh từng thứ vào ô nhập — không lưu).
3. **Hình minh họa tự vẽ**: hình người chính diện nét mảnh (cùng kiểu Vận động), **vùng đang tập tô màu nhấn**
   (thả lỏng cơ: nhóm cơ đang siết sáng lên, khi thả dịu xuống; quét cơ thể: vùng đang chú ý phát sáng nhẹ). 5-4-3-2-1
   dùng biểu tượng mắt / tay / tai / mũi / lưỡi đơn giản.
4. **Mức căng thẳng trước / sau** (tùy chọn, một chạm): trước bài hỏi "Bạn đang căng thẳng thế nào?" thang 1–5 (có
   nút Bỏ qua), sau bài hỏi lại. Lịch sử hiện "4 → 2" cạnh phiên; trang Meditation hiện trung bình giảm của từng bài
   (khi ≥ 3 lần có ghi).
5. Phiên ghi như thiền hiện có: `kind: 'meditate'`, `exercise` = `calm` · `pmr` · `scan` · `ground` → tự vào mục
   tiêu "Meditation" (phút) và chuỗi ngày, không thêm mục tiêu mới.

**Ngoài phạm vi:** giọng đọc hướng dẫn (cần thu âm / TTS — để sau), nhắc khi căng thẳng theo giờ, đo nhịp tim / HRV,
nhật ký cảm xúc chi tiết, chatbot trò chuyện, tư vấn tâm lý.

## 4. User stories
- Là người đang bị áp lực trước cuộc họp, tôi muốn bấm một nút là được dẫn thở 2 phút, không phải chọn gì.
- Là người hay căng vai gáy, tôi muốn bài siết – thả từng nhóm cơ để nhận ra chỗ mình đang gồng.
- Là người khó ngủ vì nghĩ nhiều, tôi muốn bài quét cơ thể 10 phút kèm nhạc mưa trước khi ngủ.
- Là người đang lo âu, tôi muốn một bài ngắn kéo mình về hiện tại (5-4-3-2-1).
- Là người muốn biết bài nào hợp, tôi muốn thấy mức căng thẳng giảm bao nhiêu sau mỗi bài.

## 5. Yêu cầu chi tiết & thiết kế
**Dùng lại máy nhịp** (`lib/rhythm.ts`): thả lỏng cơ và quét cơ thể là danh sách pha có nhãn riêng (`label`),
`reps: 1` — không cần đồng hồ mới. 5-4-3-2-1 là danh sách bước bấm "Tiếp" (như bước tính lần ở Vận động).

**Dữ liệu bài** (`src/lib/relax.ts`, hàm thuần + test):
```
PMR_GROUPS   [{ id: 'feet', name: 'Bàn chân', cue: 'Co các ngón chân lại, quặp xuống', region: 'feet' }, …] × 12
SCAN_REGIONS [{ id: 'head', name: 'Đỉnh đầu', cue: 'Để ý cảm giác ở da đầu…', region: 'head' }, …] × 10
GROUNDING    [{ n: 5, sense: 'thấy', icon: 'eye', hint: 'Màu sắc, đồ vật, ánh sáng…' }, …] × 5
CALM_LINES   ~10 câu trấn an ngắn, mình tự viết
pmrProgram(), scanProgram(min) → RhythmProgram
```
**Hình**: `components/BodyMap.tsx` — hình người chính diện (đầu, cổ, vai, tay, thân, hông, chân, bàn chân) chia
vùng; prop `active` (vùng sáng màu nhấn) + `tense` (siết: đậm, hơi co lại; thả: dịu). Giảm chuyển động → chỉ đổi màu.

**Dữ liệu lưu (Firestore, đổi `firestore.rules`)**:
```
users/{uid}/sessions/{id}   kind 'meditate' (sẵn có); exercise thêm 'calm' | 'pmr' | 'scan' | 'ground';
                            stressBefore?: 1–5, stressAfter?: 1–5   ← trường mới, rules kiểm optNum 1..5
```
Không lưu chữ người dùng gõ ở 5-4-3-2-1.

**Giao diện**: nút Bình tĩnh = icon (lá / sóng), `aria-label="Bình tĩnh — thở 2 phút"`, phím tắt `B`; màn Bình tĩnh
nền tối, chữ lớn, giữ màn hình sáng, nhạc thư giãn tự nhỏ khi có chuông. Màu dịu (xanh `--rest`), không đỏ.

## 6. Tiêu chí nghiệm thu
- [ ] Từ trang bất kỳ, 1 chạm vào nút Bình tĩnh → bắt đầu thở hộp ngay; 2 phút sau hiện "Thấy đỡ hơn chưa?" + "Thêm
      2 phút"; Esc thoát, phiên ≥ 30 giây được lưu.
- [ ] Thả lỏng cơ: đủ 12 nhóm theo thứ tự, siết 5 / thả 15 giây, hình sáng đúng vùng, âm báo đổi pha; tổng ~8 phút.
- [ ] Quét cơ thể 5 / 10 phút: 10 vùng, chuông nhẹ khi đổi vùng, hình sáng đúng vùng.
- [ ] 5-4-3-2-1: 5 bước, nút Tiếp / Quay lại, chữ gõ không được lưu.
- [ ] Mức căng thẳng: hỏi trước & sau (bỏ qua được), Lịch sử hiện "4 → 2"; trung bình theo bài khi ≥ 3 lần.
- [ ] Phiên vào mục tiêu Meditation và chuỗi ngày; rules nhận `stressBefore/After` 1–5, từ chối giá trị khác.
- [ ] Sáng / tối, 375px, giảm chuyển động đều đúng; không yêu cầu mạng.
- [ ] Có lưu ý an toàn (mục 7); `npm run check` sạch (test `relax.ts`, rules).

## 7. Rủi ro & bảo mật
- **Không phải điều trị.** App không chẩn đoán lo âu / trầm cảm. Ghi rõ ở trang và cuối màn Bình tĩnh: căng thẳng,
  mất ngủ, buồn chán kéo dài trên 2 tuần hoặc ảnh hưởng công việc → nên gặp bác sĩ / chuyên gia tâm lý; có ý nghĩ làm
  hại bản thân hoặc tình huống khẩn cấp → gọi **115** hoặc tới cơ sở y tế gần nhất ngay.
- **Thả lỏng cơ:** vùng đang đau / chấn thương / vừa mổ → bỏ qua hoặc chỉ tưởng tượng siết; đang mang thai → bỏ nhóm
  bụng; siết vừa sức, không nín thở. Có nút "Bỏ qua nhóm này".
- **Thở:** chóng mặt → thở bình thường lại (lưu ý sẵn có của Meditation).
- **Dữ liệu:** mức căng thẳng là dữ liệu sức khỏe tinh thần — chỉ lưu ở tài khoản của anh (rules chỉ chủ sở hữu),
  không gửi đi đâu; xóa được cùng phiên.
- **Chữ hướng dẫn tự viết**, tham khảo nguồn công khai: Jacobson (thả lỏng cơ tiến dần), WHO "Doing What Matters in
  Times of Stress" (2020), kỹ thuật 5-4-3-2-1 phổ biến trong tài liệu sức khỏe tinh thần; không chép nguyên văn.

## 8. Kế hoạch release
v0.3.0, nhánh `feature/FH-002-giam-stress` sau khi v0.2 (Vận động) gộp `main`. Deploy rules trước app. Hoàn tác:
Hosting Rollback; trường mới là tùy chọn nên bản cũ vẫn đọc được dữ liệu mới.
Công sức ước lượng: hình BodyMap + màn Bình tĩnh (~1/2), 3 bài trên máy nhịp (~1/4), mức căng thẳng + Lịch sử + test
(~1/4).

## Câu hỏi mở (mặc định nếu anh không đổi)
1. Nút Bình tĩnh: trên thanh trên (mọi trang) **và** thẻ ở Hôm nay — *mặc định: cả hai*. Điện thoại thanh trên chật →
   chỉ hiện icon.
2. Mức căng thẳng trước / sau — *mặc định: có, bỏ qua được*. Hay không hỏi cho nhanh?
3. Bài "Bình tĩnh" — *mặc định thở hộp 2 phút*; hay thở 4-7-8 (dịu sâu hơn nhưng khó với người mới)?
4. Chỗ đặt 3 bài mới — *mặc định: chế độ "Thả lỏng" trong Meditation*; hay một trang riêng "Giảm stress"?
5. Giọng đọc hướng dẫn — *mặc định để sau* (cần thu âm hoặc TTS của trình duyệt; TTS tiếng Việt chất lượng không đều).
