# Kegel

> Mã: `FH-000`, `FH-013` (giọng đọc) · PRD: [000-khoi-tao](../product/prd/000-khoi-tao.md) · Cập nhật: 16/12/2026 · Trạng thái: Đang làm

## Mục đích
Đồng hồ dẫn siết / thả cơ sàn chậu, chuyển nguyên nội dung artifact "Tập kiểm soát" của anh.

## Cách dùng / hành vi
- 6 bài: Cơ bản 3/3s ×10 · Trung bình 5/5s ×10 · Nâng cao 10/10s ×10 · Nhanh 1/1s ×20 · Thả lỏng hít 5 / thở ra 5 ×8 ·
  Thở 4/6s ×8. Mô tả từng bài dưới quả cầu.
- **Giọng đọc tiếng Việt** (FH-013, anh yêu cầu 16/12/2026; mặc định bật): đổi pha thì đọc "Siết lại", "Siết và giữ"
  (bài Nâng cao), "Thả lỏng", "Hít vào", "Hít vào, thả lỏng", "Thở ra"; xong hiệp đọc "Tuyệt vời! Xong một hiệp. Nghỉ một
  đến hai phút nhé." Đang đọc thì nhạc thư giãn nhỏ lại. Tắt riêng ở Cài đặt → Khi tập; phím M tắt cả giọng lẫn tít.
- Tắt giọng (hoặc file chưa tải xong) → âm báo: siết 660 Hz + rung, thả 440 Hz; xong "ting ting". Nút loa (phím M) bật / tắt âm.
- Bên phải: **sơ đồ cơ sàn chậu** (anh yêu cầu 14/12/2026) — xương chậu, xương mu, xương cụt kiểu biểu tượng, cơ
  sàn chậu là "võng" màu nhấn: Siết → võng nâng thành vòm + mũi tên lên, Thả → võng hạ; chữ dưới hình đổi theo pha.
  Chỉ minh họa vị trí & chiều chuyển động, không vẽ chi tiết giải phẫu nhạy cảm. Tiếp theo: vòng x/3 hiệp hôm nay, ngày liên tiếp, số hiệp 90 ngày, biểu đồ 7 ngày.
- Dưới: Lộ trình 8 tuần · Kỹ thuật kiểm soát (Dừng – bắt đầu, Ép tay, Tập trung tâm trí) · Tập đúng cách · Khi nào nên
  gặp bác sĩ.
- Phím tắt: Space bắt đầu / tạm dừng · R làm lại · M âm báo · 1–6 chọn bài · ← → bài trước / sau · ? bảng phím · Esc
  đóng. Bỏ qua khi đang gõ chữ hoặc giữ Ctrl / Alt.

## Quy tắc nghiệp vụ
- Nội dung chữ giữ nguyên artifact (anh chọn 14/12/2026). Mục tiêu mặc định 3 hiệp / ngày như artifact.
- Giọng là file mp3 tạo sẵn trong app, không gọi dịch vụ ngoài, tập được khi mất mạng. Không dùng giọng của trình duyệt:
  nhiều máy Windows không có giọng Việt, giọng "online" thì gửi chữ lên máy chủ của hãng.
- Nguồn giọng: Piper, giọng `vi_VN-vais1000-medium`, dữ liệu VAIS-1000 (giấy phép CC BY 4.0,
  https://ieee-dataport.org/documents/vais-1000-vietnamese-speech-synthesis-corpus) — đã cắt và chỉnh độ lớn.
- Khác artifact: lưu theo tài khoản (đồng bộ máy), font từ máy, phiên dở ≥ 30 giây vẫn ghi "chưa xong".
- Không có dòng chung "App chỉ hỗ trợ tập luyện…" (anh bỏ 14/12/2026); mục "Khi nào nên gặp bác sĩ" vẫn giữ.

## Dữ liệu
| Dữ liệu | Lưu ở đâu | Khóa / đường dẫn | Ghi chú |
|---|---|---|---|
| Phiên | Firestore | `sessions` `kind: 'kegel'`, `exercise`: basic/mid/adv/quick/relax/breath | |

## Mã nguồn
| File | Vai trò |
|---|---|
| `src/features/kegel/KegelPage.tsx` | trang, phím tắt |
| `src/app/voice.ts`, `src/lib/voice.ts` | phát giọng đọc; pha nào đọc câu nào |
| `src/assets/voice/*.mp3`, `scripts/gen-voice.py` | câu đọc tạo sẵn; lệnh tạo lại khi thêm / sửa câu |
| `src/components/PelvicDiagram.tsx` | sơ đồ cơ sàn chậu chạy theo nhịp |
| `src/lib/exercises.ts` | KEGEL, KEGEL_PATH, KEGEL_TECHNIQUES, KEGEL_HOW, KEGEL_DOCTOR |

## Kiểm thử
- `voice.test.ts` (mọi pha của 6 bài có câu đọc + file). `lib.test.ts` (exercises: đủ 6 bài, thời lượng). Tay: bài Cơ bản chạy đúng nhịp, phím 4 + Space đổi bài và bắt đầu.

## Giới hạn & việc còn lại
- Không chẩn đoán; dấu hiệu bất thường → mục "Khi nào nên gặp bác sĩ".

## Lịch sử
| Ngày | Phiên bản | Thay đổi |
|---|---|---|
| 14/12/2026 | 0.1.0 | Bản đầu |
| 14/12/2026 | 0.2.0 | Sơ đồ cơ sàn chậu theo nhịp |
| 16/12/2026 | Chưa phát hành | FH-013 Giọng đọc tiếng Việt |
