/**
 * Định dạng thời gian / ngày cho giao diện (DESIGN_SYSTEM mục 8: ngày DD/MM/YYYY, giờ 24h). Hàm thuần, có test.
 */

/** Giây → đồng hồ "12:05" hoặc "1:02:03" (thanh phát). Giá trị lạ → "0:00". */
export function clock(sec: number): string {
  const s = Number.isFinite(sec) && sec > 0 ? Math.floor(sec) : 0
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const ss = String(s % 60).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`
}

/** Giây → "1 giờ 5 phút" / "45 phút" / "dưới 1 phút"; 0 → "" (không rõ thời lượng). */
export function humanDuration(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return ''
  const totalMin = Math.round(sec / 60)
  if (totalMin < 1) return 'dưới 1 phút'
  const h = Math.floor(totalMin / 60)
  const m = totalMin % 60
  if (!h) return `${m} phút`
  return m ? `${h} giờ ${m} phút` : `${h} giờ`
}

/** Thời gian còn lại "còn 12 phút" — để hiện ở "Nghe tiếp" */
export function remaining(position: number, duration: number): string {
  if (!duration || duration <= position) return ''
  const d = humanDuration(duration - position)
  return d ? `còn ${d}` : ''
}

/** ISO → "15/05/2026"; chuỗi hỏng → "" */
export function dateVN(iso: string): string {
  const d = new Date(iso)
  if (!iso || Number.isNaN(d.getTime())) return ''
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  return `${dd}/${mm}/${d.getFullYear()}`
}
