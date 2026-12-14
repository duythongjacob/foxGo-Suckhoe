/**
 * Nút uống nước trên thanh trên (PRD-006, chép FoxGo Work `HeaderWellness` + `WellPanel`):
 *  - Giọt nước trong vòng tiến độ (% mục tiêu) + "3/8" (điện thoại: chỉ giọt nước).
 *  - Bấm → popup: số ly + ml, "−" (bấm nhầm) / "1 ly", hàng ly, ly tiếp theo theo lịch gợi ý (hoặc "chậm N ly"),
 *    giờ các ly hôm nay, nhắc (bật / tắt, chu kỳ, lúc nhắc tới, tạm tắt), cài đặt (mục tiêu, ml / ly, giờ thức, thông
 *    báo hệ điều hành, âm báo), link Nhật ký.
 * Số ly = ô nước của Nhật ký (app/useWater.ts). Nhắc chạy ngầm ở app/WaterTimer.tsx. Tài liệu: docs/features/uong-nuoc.md.
 */
import { MinusOutlined, PlusOutlined, SettingOutlined } from '@ant-design/icons'
import { Button, Dropdown, InputNumber, Popover, Switch, Tooltip } from 'antd'
import { useState, type CSSProperties } from 'react'
import { href } from '@/lib/route'
import { clockOf, nextRemindAt, planSummary, volumeText, waterPlan } from '@/lib/water'
import { useNow } from './focusStore'
import { useWater } from './useWater'
import { setWaterSettings, snoozeWater, useWaterRemind, useWaterSettings } from './waterStore'

/** Giọt nước (cùng hình FoxGo Work) */
export function DropIcon() {
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden fill="currentColor">
      <path d="M12 2.5c-.3 0-.6.15-.78.4C9.6 5.1 5 11.2 5 14.7 5 18.7 8.1 21.5 12 21.5s7-2.8 7-6.8c0-3.5-4.6-9.6-6.22-11.8A.97.97 0 0 0 12 2.5Z" />
    </svg>
  )
}

function Panel({ onClose }: { onClose: () => void }) {
  const cfg = useWaterSettings()
  const rem = useWaterRemind()
  const { cups, times, drink, undo } = useWater()
  const now = useNow(true, 30_000)
  const [setup, setSetup] = useState(false)
  const d = new Date(now)
  const plan = planSummary(waterPlan(cfg, cups, d.getHours() * 60 + d.getMinutes()))
  const pct = Math.min(100, Math.round((cups / cfg.goalCups) * 100))
  const next = nextRemindAt(rem, cfg, cups)
  const snoozed = rem.snoozeUntil > now

  const askNotify = async (on: boolean) => {
    if (on && 'Notification' in window && Notification.permission === 'default')
      await Notification.requestPermission()
    setWaterSettings({ notify: on && 'Notification' in window && Notification.permission === 'granted' })
  }

  return (
    <div className="fh-water">
      <div className="fh-water-head">
        <span>
          <b>Nước hôm nay</b>
          <small>
            {d.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit' })}
          </small>
        </span>
        <span className="fh-water-pct">{pct}%</span>
      </div>

      <div className="fh-water-row">
        <span className="fh-water-ic">
          <DropIcon />
        </span>
        <span className="fh-water-txt">
          <b>
            {cups}/{cfg.goalCups} ly
          </b>
          <small>
            {volumeText(cups * cfg.cupMl)} / {volumeText(cfg.goalCups * cfg.cupMl)}
          </small>
        </span>
        <Button
          icon={<MinusOutlined />}
          onClick={() => void undo()}
          disabled={!cups}
          aria-label="Bớt 1 ly (bấm nhầm)"
        />
        <Button type="primary" icon={<PlusOutlined />} onClick={() => void drink()}>
          1 ly
        </Button>
      </div>
      <i className="fh-water-bar" aria-hidden>
        <i style={{ width: `${pct}%` }} />
      </i>
      <div className="fh-cups" aria-hidden>
        {Array.from({ length: cfg.goalCups }, (_, i) => (
          <i key={i} className={i < cups ? 'on' : undefined} />
        ))}
        {cups > cfg.goalCups && <b>+{cups - cfg.goalCups}</b>}
      </div>

      <p className="fh-water-plan">
        {cups >= cfg.goalCups
          ? 'Đủ mục tiêu hôm nay — uống thêm khi khát.'
          : plan.behind >= 2
            ? `Đang chậm ${plan.behind} ly so với lịch — uống từng ngụm, đừng dồn một lúc.`
            : plan.next
              ? `Ly tiếp theo khoảng ${plan.next}.`
              : 'Ngoài giờ thức — mai tiếp nhé.'}
      </p>
      {times.length > 0 && (
        <div className="fh-water-times" aria-label="Giờ các ly hôm nay">
          {times.map((t) => (
            <span key={t}>{clockOf(t)}</span>
          ))}
        </div>
      )}

      <div className="fh-water-remind">
        <Switch
          size="small"
          checked={cfg.on}
          onChange={(on) => setWaterSettings({ on })}
          aria-label="Nhắc uống nước"
        />
        <span className="fh-water-txt">
          <b>Nhắc mỗi {cfg.every} phút</b>
          <small>
            {!cfg.on
              ? 'đang tắt'
              : snoozed
                ? `tạm tắt tới ${clockOf(rem.snoozeUntil)}`
                : next
                  ? `nhắc lúc ${clockOf(next)} · ${cfg.start}–${cfg.end}, không nhắc khi đang tập trung`
                  : 'đủ mục tiêu — không nhắc nữa'}
          </small>
        </span>
        {cfg.on && (
          <Dropdown
            trigger={['click']}
            menu={{
              items: snoozed
                ? [{ key: '0', label: 'Bật lại ngay', onClick: () => snoozeWater(0) }]
                : [
                    { key: '60', label: 'Tạm tắt 1 giờ', onClick: () => snoozeWater(60) },
                    { key: '120', label: 'Tạm tắt 2 giờ', onClick: () => snoozeWater(120) },
                    {
                      key: 'day',
                      label: 'Tắt tới hết hôm nay',
                      onClick: () => {
                        const end = new Date(now)
                        end.setHours(24, 0, 0, 0)
                        snoozeWater(Math.ceil((end.getTime() - now) / 60_000))
                      },
                    },
                  ],
            }}
          >
            <Button size="small">{snoozed ? 'Đang tạm tắt' : 'Tạm tắt'}</Button>
          </Dropdown>
        )}
        <Tooltip title="Cài đặt nước">
          <Button
            size="small"
            type="text"
            icon={<SettingOutlined />}
            aria-label="Cài đặt nước"
            aria-expanded={setup}
            onClick={() => setSetup((v) => !v)}
          />
        </Tooltip>
      </div>

      {setup && (
        <div className="fh-water-setup">
          <label>
            <span>Mục tiêu (ly)</span>
            <InputNumber
              size="small"
              min={1}
              max={20}
              value={cfg.goalCups}
              onChange={(v) => v && setWaterSettings({ goalCups: v })}
            />
          </label>
          <label>
            <span>Một ly (ml)</span>
            <InputNumber
              size="small"
              min={50}
              max={1000}
              step={50}
              value={cfg.cupMl}
              onChange={(v) => v && setWaterSettings({ cupMl: v })}
            />
          </label>
          <label>
            <span>Nhắc mỗi (phút)</span>
            <InputNumber
              size="small"
              min={15}
              max={180}
              step={15}
              value={cfg.every}
              onChange={(v) => v && setWaterSettings({ every: v })}
            />
          </label>
          <label>
            <span>Giờ thức</span>
            <span className="fh-water-hours">
              <input
                type="time"
                value={cfg.start}
                aria-label="Từ"
                onChange={(e) => setWaterSettings({ start: e.target.value })}
              />
              –
              <input
                type="time"
                value={cfg.end}
                aria-label="Đến"
                onChange={(e) => setWaterSettings({ end: e.target.value })}
              />
            </span>
          </label>
          <label>
            <span>Thông báo khi đang ở cửa sổ khác</span>
            <Switch size="small" checked={cfg.notify} onChange={(v) => void askNotify(v)} />
          </label>
          <label>
            <span>Âm báo</span>
            <Switch size="small" checked={cfg.sound} onChange={(sound) => setWaterSettings({ sound })} />
          </label>
          <p className="fh-muted fh-small">
            Mục tiêu {volumeText(cfg.goalCups * cfg.cupMl)} là mức phổ biến cho người trưởng thành khỏe mạnh.
            Bệnh tim, thận hoặc được dặn hạn chế nước → theo hướng dẫn của bác sĩ.
          </p>
        </div>
      )}

      <a className="fh-link fh-water-link" href={href('journal')} onClick={onClose}>
        Mở Nhật ký
      </a>
    </div>
  )
}

export default function WaterButton({ compact }: { compact?: boolean }) {
  const cfg = useWaterSettings()
  const { cups } = useWater()
  const [open, setOpen] = useState(false)
  const pct = Math.min(100, (cups / cfg.goalCups) * 100)
  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      trigger="click"
      placement="bottomRight"
      arrow={false}
      destroyOnHidden
      content={<Panel onClose={() => setOpen(false)} />}
    >
      <Tooltip title={open ? '' : `Nước hôm nay: ${cups}/${cfg.goalCups} ly`} placement="bottom">
        <button
          type="button"
          className={`fh-water-btn${open ? ' on' : ''}${compact ? ' is-compact' : ''}`}
          aria-label={`Nước hôm nay: ${cups} trên ${cfg.goalCups} ly`}
          aria-expanded={open}
        >
          <span className="fh-water-ring" style={{ '--pct': `${pct}%` } as CSSProperties} aria-hidden>
            <DropIcon />
          </span>
          {!compact && (
            <span className="fh-water-num">
              {cups}
              <small>/{cfg.goalCups}</small>
            </span>
          )}
        </button>
      </Tooltip>
    </Popover>
  )
}
