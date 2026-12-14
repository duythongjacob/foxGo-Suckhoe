/**
 * Đầu trang: tiêu đề lớn + một dòng mô tả + chỗ cho nút bên phải. Phong cách "Biên tập tĩnh" của Muse / Mind — chữ là
 * trung tâm, không khung. Dùng ở mọi trang. Tài liệu: docs/PHONG_CACH.md.
 */
import type { ReactNode } from 'react'

export default function PageHeader({ title, lead, extra }: { title: ReactNode; lead?: ReactNode; extra?: ReactNode }) {
  return (
    <header className="fh-pagehead">
      <div>
        <h1 className="fh-h1">{title}</h1>
        {lead && <p className="fh-lead">{lead}</p>}
      </div>
      {extra && <div className="fh-pagehead-extra">{extra}</div>}
    </header>
  )
}
