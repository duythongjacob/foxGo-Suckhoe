/**
 * Dòng lưu ý an toàn riêng của từng trang (Thở & Thiền: chóng mặt thì dừng; Nhật ký: dấu hiệu nên gặp bác sĩ) —
 * giới hạn trong CLAUDE.md của app. Câu chung "App chỉ hỗ trợ tập luyện…" anh bỏ 14/12/2026; Kegel giữ mục
 * "Khi nào nên gặp bác sĩ".
 */
export default function MedicalNote({ text }: { text: string }) {
  return <p className="fh-medical">{text}</p>
}
