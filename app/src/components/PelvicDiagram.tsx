/**
 * Sơ đồ cơ sàn chậu cho trang Kegel (anh yêu cầu 14/12/2026): xương chậu nhìn chính diện kiểu biểu tượng (nét mảnh),
 * xương mu ở giữa phía trước, xương cụt phía sau, cơ sàn chậu = "võng" màu nhấn căng giữa. Chạy theo nhịp: Siết →
 * võng nâng lên + mũi tên lên; Thả → võng hạ xuống. Chỉ minh họa vị trí & chiều chuyển động, không vẽ chi tiết giải
 * phẫu nhạy cảm. Tự vẽ, không ảnh ngoài.
 *
 * Vì sao đổi độ võng bằng transform scaleY thay vì đổi thuộc tính `d` của path: transition `d` chưa chạy trên Safari;
 * scaleY quanh đường nối hai đầu võng (y = ANCHOR_Y) cho cùng hiệu ứng ở mọi trình duyệt. Giảm chuyển động → đổi ngay.
 * Tài liệu: docs/features/kegel.md.
 */
import type { CSSProperties } from 'react'

/** y của đường nối xương mu – xương cụt (gốc co giãn của võng) */
const ANCHOR_Y = 96

export default function PelvicDiagram({
  lift,
  transitionSec = 1,
}: {
  /** true = đang siết (võng nâng) */
  lift: boolean
  /** Thời gian chuyển (giây), theo pha hiện tại */
  transitionSec?: number
}) {
  const t = { transitionDuration: `${Math.min(2, Math.max(0.2, transitionSec))}s` } as CSSProperties
  return (
    <svg className={`fh-pelvis${lift ? ' is-lift' : ''}`} viewBox="0 0 200 140" role="img"
      aria-label={lift ? 'Sơ đồ: cơ sàn chậu đang siết, nâng lên' : 'Sơ đồ: cơ sàn chậu thả lỏng, hạ xuống'}>
      {/* xương chậu: hai cánh chậu + vành chậu */}
      <path className="bone" d="M30 30 C 26 60, 44 82, 70 90 M170 30 C 174 60, 156 82, 130 90" />
      <path className="bone" d="M30 30 C 52 22, 70 34, 82 52 M170 30 C 148 22, 130 34, 118 52" />
      <path className="bone thin" d="M82 52 C 90 60, 110 60, 118 52" />
      {/* xương mu (trước) và xương cụt (sau, nét đứt vì nằm phía sau) */}
      <path className="bone" d="M70 90 C 80 98, 92 100, 100 100 C 108 100, 120 98, 130 90" />
      <path className="bone back" d="M92 66 C 96 76, 104 76, 108 66" />
      {/* võng cơ sàn chậu */}
      <g className="sling" style={{ ...t, transformOrigin: `100px ${ANCHOR_Y}px` }}>
        <path d={`M66 ${ANCHOR_Y} C 80 128, 120 128, 134 ${ANCHOR_Y}`} />
      </g>
      {/* mũi tên nâng */}
      <g className="arrow" style={t}>
        <path d="M100 132 V 112 M93 119 L100 112 L107 119" />
      </g>
      <text x="100" y="18" className="lbl">Xương chậu</text>
      <text x="100" y="62" className="lbl sm">xương cụt (sau)</text>
      <text x="100" y="82" className="lbl sm">xương mu (trước)</text>
      <text x="166" y="130" className="lbl acc">cơ sàn chậu</text>
    </svg>
  )
}
