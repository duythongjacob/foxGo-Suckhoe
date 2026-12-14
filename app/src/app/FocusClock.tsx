/**
 * Đồng hồ Tập trung trên thanh trên (chép từ FoxGo Mind FM-030) — chỉ hiện khi đang chạy / tạm dừng, để mọi trang đều thấy còn bao lâu.
 * Dạng viên "● 18:42": chấm màu theo pha (cam = tập trung, xanh = nghỉ), nhấp nháy khi đang chạy. Bấm → trang Tập
 * trung (điều khiển đầy đủ ở đó — thanh trên giữ gọn, khác Work có popup). Tài liệu: docs/features/tap-trung.md.
 */
import { Tooltip } from 'antd'
import { href } from '@/lib/route'
import { isActive, isRunning, leftMs, mmss, PHASE_LABEL } from '@/lib/focus'
import { useFocus, useNow } from './focusStore'

export default function FocusClock() {
  const p = useFocus()
  const now = useNow(isRunning(p))
  if (!isActive(p)) return null
  const left = mmss(leftMs(p, now))
  const label = `${PHASE_LABEL[p.phase]}${isRunning(p) ? '' : ' (tạm dừng)'}`
  return (
    <Tooltip title={`${label} — còn ${left}`}>
      <a
        className={`fh-fc-pill is-${p.phase === 'focus' ? 'focus' : 'break'}${isRunning(p) ? ' is-running' : ''}`}
        href={href('focus')}
        aria-label={`${label}, còn ${left}. Mở trang Tập trung`}
      >
        <span className="fh-fc-dot" aria-hidden />
        <span className="fh-fc-time">{left}</span>
      </a>
    </Tooltip>
  )
}
