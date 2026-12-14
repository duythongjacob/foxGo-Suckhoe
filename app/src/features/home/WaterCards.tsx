/**
 * Uống nước trên trang Hôm nay (chép FoxGo Work FW-021 "Nước hôm nay" + "Nước 7 ngày qua", anh yêu cầu 14/12/2026):
 *  - Nước hôm nay: số ly / mục tiêu + ml, hàng ly (khuôn nét đứt = ly trong mục tiêu, tô đặc = đã uống, xanh lá = vượt
 *    mục tiêu), "Ly tiếp theo khoảng HH:mm" (lịch gợi ý lib/water.ts) hoặc "chậm N ly", 2 nút Uống 1 ly · Lịch sử.
 *  - Lịch sử (modal): tổng ly / ml, giờ từng ly, "Bớt ly gần nhất", lịch gợi ý cả ngày (đã uống · tới giờ · tiếp theo).
 *  - Nước 7 ngày qua: cột số ly mỗi ngày (một sắc --water, hôm nay đậm), vạch mục tiêu nét đứt, rê / chạm / Tab vào
 *    cột → hộp số; dòng tóm tắt trung bình + số ngày đủ mục tiêu; danh sách ẩn cho trình đọc màn hình.
 *  - Uống nước đúng cách: khuyến nghị (EFSA, NHS, WHO — nguồn ghi ở docs/features/uong-nuoc.md) so với mục tiêu của bạn,
 *    6 mẹo ngắn, khi nào gặp bác sĩ. Chỉ là thói quen chung — không chẩn đoán, không thay lời khuyên y tế.
 * Số ly = ô nước của Nhật ký (app/useWater.ts) — cùng nguồn với nút giọt nước trên thanh trên.
 * Tài liệu: docs/features/uong-nuoc.md.
 */
import { MinusOutlined, PlusOutlined } from '@ant-design/icons'
import { Button, Modal } from 'antd'
import { useState, type CSSProperties } from 'react'
import { useNow } from '@/app/focusStore'
import { useUser } from '@/app/userContext'
import { useWater } from '@/app/useWater'
import { DropIcon } from '@/app/WaterButton'
import { useWaterSettings } from '@/app/waterStore'
import { dayMonth, lastNDays, weekdayShort } from '@/lib/dates'
import { clockOf, cupsOf, planSummary, volumeText, waterPlan, type WaterSlot } from '@/lib/water'

const SLOT_LABEL: Record<WaterSlot['state'], string> = {
  done: 'đã uống',
  due: 'tới giờ',
  next: 'tiếp theo',
  later: '',
}

function planLine(cups: number, goal: number, slots: WaterSlot[]) {
  const plan = planSummary(slots)
  if (cups >= goal) return 'Đủ mục tiêu hôm nay — uống thêm khi khát.'
  if (plan.behind >= 2) return `Đang chậm ${plan.behind} ly so với lịch — uống từng ngụm, đừng dồn một lúc.`
  if (plan.next) return `Ly tiếp theo khoảng ${plan.next}.`
  return 'Ngoài giờ thức — mai tiếp nhé.'
}

export function WaterToday() {
  const cfg = useWaterSettings()
  const { cups, times, drink, undo } = useWater()
  const now = useNow(true, 30_000)
  const [hist, setHist] = useState(false)
  const d = new Date(now)
  const slots = waterPlan(cfg, cups, d.getHours() * 60 + d.getMinutes())
  const pct = Math.min(100, Math.round((cups / cfg.goalCups) * 100))
  const shown = Math.max(cfg.goalCups, cups)

  return (
    <section className="fh-card fh-wcard" aria-labelledby="water-today">
      <div className="fh-card-head">
        <h3 id="water-today" className="fh-h3">
          Nước hôm nay
        </h3>
        <span className="fh-wcard-pct">{pct}%</span>
      </div>
      <div className="fh-wcard-sum">
        <span className="fh-wcard-ic" aria-hidden>
          <DropIcon />
        </span>
        <b>
          {cups}
          <small>/{cfg.goalCups} ly</small>
        </b>
        <span className="fh-muted fh-small">
          {volumeText(cups * cfg.cupMl)} / {volumeText(cfg.goalCups * cfg.cupMl)}
        </span>
      </div>
      <div className="fh-wcups" role="img" aria-label={`Đã uống ${cups} trên ${cfg.goalCups} ly`}>
        {Array.from({ length: shown }, (_, i) => (
          <i
            key={i}
            className={`${i < cups ? 'on' : ''}${i >= cfg.goalCups ? ' extra' : ''}`.trim() || undefined}
          />
        ))}
      </div>
      <p className="fh-wcard-plan">{planLine(cups, cfg.goalCups, slots)}</p>
      <div className="fh-wcard-btns">
        <Button
          type="primary"
          className="fh-wcard-drink"
          icon={<PlusOutlined />}
          onClick={() => void drink()}
        >
          Uống 1 ly ({cfg.cupMl} ml)
        </Button>
        <Button onClick={() => setHist(true)}>Lịch sử</Button>
      </div>

      <Modal open={hist} onCancel={() => setHist(false)} footer={null} title="Nước hôm nay" width={420}>
        <div className="fh-whist">
          <p>
            <b>
              {cups}/{cfg.goalCups} ly
            </b>{' '}
            · {volumeText(cups * cfg.cupMl)}
          </p>
          <i className="fh-water-bar" aria-hidden>
            <i style={{ width: `${pct}%` }} />
          </i>
          <h4 className="fh-eyebrow">Đã uống</h4>
          {times.length ? (
            <ol className="fh-whist-times">
              {times.map((t, i) => (
                <li key={t}>
                  <span>Ly {i + 1}</span>
                  <b>{clockOf(t)}</b>
                </li>
              ))}
              {cups > times.length && (
                <li className="fh-muted">+{cups - times.length} ly ghi tay trong Nhật ký (không có giờ)</li>
              )}
            </ol>
          ) : (
            <p className="fh-muted fh-small">
              {cups ? `${cups} ly ghi tay trong Nhật ký (không có giờ).` : 'Chưa uống ly nào hôm nay.'}
            </p>
          )}
          <Button icon={<MinusOutlined />} disabled={!cups} onClick={() => void undo()}>
            Bớt ly gần nhất
          </Button>
          <h4 className="fh-eyebrow">
            Lịch gợi ý {cfg.start}–{cfg.end}
          </h4>
          <ul className="fh-whist-plan">
            {slots.map((s, i) => (
              <li key={i} className={`is-${s.state}`}>
                <span>{s.time}</span>
                <span>Ly {i + 1}</span>
                <small>{SLOT_LABEL[s.state]}</small>
              </li>
            ))}
          </ul>
          <p className="fh-muted fh-small">
            Chia đều từ 30 phút sau giờ dậy tới 1 giờ trước giờ ngủ. Đổi mục tiêu, giờ thức ở nút giọt nước
            trên thanh trên.
          </p>
        </div>
      </Modal>
    </section>
  )
}

export function WaterWeek() {
  const cfg = useWaterSettings()
  const { today, journal } = useUser()
  const { cups: todayCups } = useWater()
  const [hover, setHover] = useState<number | null>(null)
  const days = lastNDays(today, 7).map((date) => ({
    date,
    cups: date === today ? todayCups : cupsOf(journal.get(date)),
  }))
  // chừa 15% trên đầu để cột cao nhất / vạch mục tiêu không chạm hộp số
  const max = Math.max(cfg.goalCups, ...days.map((x) => x.cups), 1) * 1.15
  const total = days.reduce((s, x) => s + x.cups, 0)
  const met = days.filter((x) => x.cups >= cfg.goalCups).length
  const avg = Math.round((total / 7) * 10) / 10
  const h = hover !== null ? days[hover] : null

  return (
    <section className="fh-card fh-wcard" aria-labelledby="water-week">
      <div className="fh-card-head">
        <h3 id="water-week" className="fh-h3">
          Nước 7 ngày qua
        </h3>
        <span className="fh-muted fh-small">
          TB {avg.toString().replace('.', ',')} ly/ngày · đủ {met}/7 ngày
        </span>
      </div>
      <div className="fh-wweek" onPointerLeave={() => setHover(null)}>
        <i className="fh-wweek-goal" style={{ '--g': cfg.goalCups / max } as CSSProperties} aria-hidden>
          <span>{cfg.goalCups} ly</span>
        </i>
        {days.map((x, i) => (
          <button
            key={x.date}
            type="button"
            className={`fh-wweek-col${x.date === today ? ' is-today' : ''}${i === hover ? ' is-on' : ''}`}
            aria-label={`${weekdayShort(x.date)} ${dayMonth(x.date)}: ${x.cups} ly`}
            onPointerEnter={() => setHover(i)}
            onPointerDown={() => setHover(i)}
            onFocus={() => setHover(i)}
            onBlur={() => setHover(null)}
          >
            <span className="fh-wweek-bar" style={{ height: `${(x.cups / max) * 100}%` }} />
            <small>{x.date === today ? 'Hôm nay' : weekdayShort(x.date)}</small>
          </button>
        ))}
        {h && (
          <div
            className="fh-wweek-tip"
            role="status"
            style={{ left: `${((hover! + 0.5) / 7) * 100}%` }}
            data-side={hover! > 3 ? 'left' : 'right'}
          >
            <b>
              {weekdayShort(h.date)}, {dayMonth(h.date)}
            </b>
            <span>
              {h.cups} ly · {volumeText(h.cups * cfg.cupMl)}
            </span>
          </div>
        )}
      </div>
    </section>
  )
}

/** Khuyến nghị có nguồn — sửa ở đây thì sửa cả bảng nguồn trong docs/features/uong-nuoc.md */
const FACTS = [
  { big: '2–2,5 lít', text: 'tổng nước mỗi ngày cho người lớn (nữ ~2 lít, nam ~2,5 lít)', src: 'EFSA' },
  {
    big: '6–8 ly',
    text: 'nước và đồ uống mỗi ngày — nước lọc, sữa ít béo, trà, cà phê đều tính',
    src: 'NHS',
  },
  { big: '20–30%', text: 'lượng nước đến từ thức ăn: rau, trái cây, canh, cháo', src: 'EFSA' },
] as const

const TIPS = [
  { t: 'Rải đều cả ngày', d: 'Mỗi lần vài ngụm tới một ly, đừng dồn nhiều lít trong một lúc.' },
  { t: 'Nhìn màu nước tiểu', d: 'Vàng nhạt là đủ; vàng sẫm, mùi nặng → uống thêm.' },
  { t: 'Uống thêm khi cần', d: 'Trời nóng, vận động ra mồ hôi, sốt, nôn hay tiêu chảy.' },
  { t: 'Ưu tiên nước lọc', d: 'Hạn chế nước ngọt, trà sữa — nhiều đường, ít lợi.' },
  { t: 'Ly đầu ngày', d: 'Một ly sau khi dậy; để sẵn bình nước trong tầm mắt.' },
  { t: 'Bớt trước khi ngủ', d: 'Uống chính trong ngày, 1–2 giờ trước ngủ chỉ nhấp vài ngụm.' },
] as const

export function WaterTips() {
  const cfg = useWaterSettings()
  const goalMl = cfg.goalCups * cfg.cupMl
  return (
    <section className="fh-card fh-wtips" aria-labelledby="water-tips">
      <div className="fh-card-head">
        <h3 id="water-tips" className="fh-h3">
          Uống nước đúng cách
        </h3>
        <span className="fh-muted fh-small">
          Mục tiêu của bạn: {cfg.goalCups} ly × {cfg.cupMl} ml = {volumeText(goalMl)}
        </span>
      </div>
      <div className="fh-wtips-facts">
        {FACTS.map((f) => (
          <div key={f.big} className="fh-wtips-fact">
            <b>{f.big}</b>
            <span>{f.text}</span>
            <small>Nguồn: {f.src}</small>
          </div>
        ))}
      </div>
      <ul className="fh-wtips-list">
        {TIPS.map((x) => (
          <li key={x.t}>
            <span className="fh-wtips-dot" aria-hidden>
              <DropIcon />
            </span>
            <span>
              <b>{x.t}</b>
              <span>{x.d}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="fh-wtips-warn">
        Đang được dặn hạn chế nước (bệnh tim, thận, gan…) → theo hướng dẫn của bác sĩ, không theo mục tiêu ở
        đây. Khát dữ dội, chóng mặt, lú lẫn, rất ít đi tiểu → đi khám. App chỉ hỗ trợ tạo thói quen, không
        thay thế tư vấn y khoa.
      </p>
    </section>
  )
}
