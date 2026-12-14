/**
 * Hôm nay `#/` (PRD-000 mục 3.1): lời chào + chuỗi ngày, 4 vòng mục tiêu (Kegel hiệp, thở & thiền phút, vận động
 * phút — PRD-001, tập trung phút) bấm vào là tới bài, nhắc ghi nhật ký, danh sách phiên hôm nay, sửa mục tiêu. Hai thẻ một chạm: Bình
 * tĩnh 2 phút (PRD-002) và Nghỉ mắt 20 giây + số lần hôm nay (PRD-004). Thẻ "Hôm nay thế nào?" chấm 4 tiêu chí 1–10,
 * lưu ngay vào Nhật ký của ngày (PRD-005, components/DayRating.tsx) + link báo cáo. Từ trang chủ bắt đầu một bài
 * trong ≤ 2 chạm (chỉ số thành công PRD-000 mục 2). Tài liệu: docs/features/hom-nay.md.
 */
import { EditOutlined, EyeOutlined, FireOutlined, HeartOutlined, RightOutlined } from '@ant-design/icons'
import { Button, InputNumber, Modal } from 'antd'
import { m } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { openCalm } from '@/app/calmStore'
import { openEyes, useEyesLog } from '@/app/eyesStore'
import { useUser } from '@/app/userContext'
import DayRating, { DayResult } from '@/components/DayRating'
import { WaterTips, WaterToday, WaterWeek } from './WaterCards'
import HealthDot from '@/components/HealthDot'
import { itemV, listV } from '@/components/motionPresets'
import { withRating, type CriterionKey } from '@/lib/dayRating'
import { exerciseName } from '@/lib/exercises'
import { cleanEntry, hasData } from '@/lib/journal'
import { href, type RouteName } from '@/lib/route'
import { GOAL_LIMITS, goalProgress, emptyTotals, minutesText } from '@/lib/sessions'
import type { Goals, JournalEntry } from '@/lib/types'

/** "Chào buổi sáng" theo giờ máy */
function greeting(h: number) {
  return h < 11 ? 'Chào buổi sáng' : h < 14 ? 'Chào buổi trưa' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối'
}

function Ring({ value }: { value: number }) {
  const C = 2 * Math.PI * 42
  return (
    <svg viewBox="0 0 100 100" className="fh-goal-ring" aria-hidden="true">
      <circle cx="50" cy="50" r="42" className="track" />
      <circle
        cx="50"
        cy="50"
        r="42"
        className="bar"
        strokeDasharray={C}
        strokeDashoffset={C * (1 - Math.min(1, value))}
        transform="rotate(-90 50 50)"
      />
    </svg>
  )
}

function GoalCard({
  to,
  title,
  value,
  text,
  sub,
}: {
  to: RouteName
  title: string
  value: number
  text: ReactNode
  sub: string
}) {
  return (
    <m.a variants={itemV} href={href(to)} className={`fh-card fh-goal-card${value >= 1 ? ' is-met' : ''}`}>
      <Ring value={value} />
      <div>
        <span className="fh-goal-title">{title}</span>
        <b>{text}</b>
        <span className="fh-muted fh-small">{sub}</span>
      </div>
      <RightOutlined className="fh-goal-go" aria-hidden />
    </m.a>
  )
}

/** Ô "Nghỉ nhanh" — một chạm mở bài phủ toàn màn hình (Bình tĩnh PRD-002, Nghỉ mắt PRD-004) */
function QuickTile({
  tone,
  icon,
  title,
  sub,
  onClick,
}: {
  tone: 'calm' | 'eyes'
  icon: ReactNode
  title: string
  sub: string
  onClick: () => void
}) {
  return (
    <button type="button" className={`fh-quick-tile is-${tone}`} onClick={onClick}>
      <span className="fh-quick-ic" aria-hidden>
        {icon}
      </span>
      <span className="fh-quick-text">
        <b>{title}</b>
        <span>{sub}</span>
      </span>
      <RightOutlined className="fh-quick-go" aria-hidden />
    </button>
  )
}

/**
 * Thẻ "Hôm nay thế nào?" — gộp chấm ngày (PRD-005) và "Nghỉ nhanh" (Bình tĩnh, Nghỉ mắt) cho gọn (anh yêu cầu
 * 14/12/2026). Mỗi chạm số lưu ngay (gộp vào Nhật ký của ngày, giữ các ô khác); hiện số mới ngay trên máy (lạc quan)
 * trong lúc chờ Firestore báo về; lưu lỗi / chưa đăng nhập → trả lại số đã lưu.
 */
function TodayCheckin({ eyes }: { eyes: number }) {
  const { today, journal, saveJournal } = useUser()
  const saved = journal.get(today)
  const [local, setLocal] = useState<Partial<JournalEntry> | null>(null)
  /** bản mới nhất, để chạm liên tiếp nhanh không ghi đè nhau */
  const latest = useRef<Partial<JournalEntry> | undefined>(saved)
  useEffect(() => {
    latest.current = saved
    setLocal(null)
  }, [saved])
  const rate = async (patch: Partial<Record<CriterionKey, number | undefined>>) => {
    const next = withRating(latest.current, today, patch)
    latest.current = next
    setLocal(next)
    const ok = await saveJournal(cleanEntry(next, Date.now()))
    if (!ok) {
      latest.current = saved
      setLocal(null)
    }
  }
  const value = local ?? saved
  return (
    <section className="fh-card fh-checkin" aria-labelledby="today-rate">
      <div className="fh-checkin-rate">
        <div className="fh-checkin-head">
          <h3 id="today-rate" className="fh-h3">
            Hôm nay thế nào?
          </h3>
          <DayResult value={value} inline />
          <a className="fh-link" href={href('report')}>
            Báo cáo <RightOutlined />
          </a>
        </div>
        <DayRating value={value} onChange={(p) => void rate(p)} compact result={false} />
      </div>
      <aside className="fh-checkin-quick" aria-label="Nghỉ nhanh">
        <span className="fh-eyebrow">Nghỉ nhanh</span>
        <QuickTile
          tone="calm"
          icon={<HeartOutlined />}
          title="Bình tĩnh"
          sub="2 phút · thở hộp · phím B"
          onClick={openCalm}
        />
        <QuickTile
          tone="eyes"
          icon={<EyeOutlined />}
          title="Nghỉ mắt"
          sub={eyes > 0 ? `30 giây · hôm nay ${eyes} lần` : '30 giây · nhìn xa, chớp chậm'}
          onClick={() => openEyes('quick')}
        />
      </aside>
    </section>
  )
}

function GoalEditor({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { goals, saveGoals } = useUser()
  const [g, setG] = useState<Goals>(goals)
  const row = (k: keyof Goals, label: string, unit: string) => (
    <label className="fh-fc-set">
      <span>{label}</span>
      <InputNumber
        min={GOAL_LIMITS[k].min}
        max={GOAL_LIMITS[k].max}
        step={GOAL_LIMITS[k].step}
        value={g[k]}
        suffix={unit}
        onChange={(v) => typeof v === 'number' && setG({ ...g, [k]: v })}
        aria-label={label}
      />
    </label>
  )
  return (
    <Modal
      open={open}
      title="Mục tiêu mỗi ngày"
      okText="Lưu"
      cancelText="Hủy"
      onCancel={onClose}
      afterOpenChange={(o) => o && setG(goals)}
      onOk={async () => {
        await saveGoals(g)
        onClose()
      }}
    >
      <div className="fh-fc-sets">
        {row('kegelSets', 'Kegel', 'hiệp')}
        {row('calmMin', 'Meditation', 'phút')}
        {row('moveMin', 'Vận động', 'phút')}
        {row('focusMin', 'Tập trung', 'phút')}
      </div>
      <p className="fh-muted fh-small">Đều đặn mỗi ngày quan trọng hơn tập thật nặng — đặt vừa sức.</p>
    </Modal>
  )
}

export default function HomePage() {
  const { user, today, byDay, sessions, streak, goals, journal, ready } = useUser()
  const [editing, setEditing] = useState(false)
  const eyes = useEyesLog()[today] ?? 0
  const t = byDay.get(today) ?? emptyTotals()
  const p = goalProgress(t, goals)
  const all = Object.keys(p).length
  const met = Object.values(p).filter((v) => v >= 1).length
  const todaySessions = sessions.filter((s) => s.date === today).sort((a, b) => b.startedAt - a.startedAt)
  const name = user?.name.split(' ').slice(-1)[0]
  const lead =
    met === all
      ? `Đủ cả ${all} mục tiêu hôm nay. Tuyệt vời!`
      : t.sessions
        ? `Đã xong ${met}/${all} mục tiêu — làm thêm vài phút nữa nhé.`
        : 'Vài phút mỗi ngày là đủ. Bắt đầu với một bài nhé?'

  return (
    <div className="fh-page">
      <section className="fh-hero">
        <HealthDot size={72} breathe mood={met === all ? 'happy' : 'calm'} />
        <div>
          <h1 className="fh-h1">
            {greeting(new Date().getHours())}
            {name ? `, ${name}` : ''}!
          </h1>
          <p className="fh-lead">{ready ? lead : 'Đang tải…'}</p>
        </div>
        <span className="fh-streak-chip" title="Ngày liên tiếp có bài hoàn thành">
          <FireOutlined /> {streak} ngày
        </span>
      </section>

      <TodayCheckin eyes={eyes} />

      <div className="fh-card-head">
        <h2 className="fh-h2">Mục tiêu hôm nay</h2>
        <Button type="text" icon={<EditOutlined />} onClick={() => setEditing(true)}>
          Sửa mục tiêu
        </Button>
      </div>
      <m.div className="fh-goals" variants={listV} initial="hidden" animate="show">
        <GoalCard
          to="kegel"
          title="Kegel"
          value={p.kegelSets}
          text={`${t.kegelSets}/${goals.kegelSets} hiệp`}
          sub="Siết – thả theo nhịp"
        />
        <GoalCard
          to="breath"
          title="Meditation"
          value={p.calmMin}
          text={`${minutesText(t.calmSec)} / ${goals.calmMin} phút`}
          sub="Thở, thiền, thả lỏng cơ, quét cơ thể"
        />
        <GoalCard
          to="move"
          title="Vận động"
          value={p.moveMin}
          text={`${minutesText(t.moveSec)} / ${goals.moveMin} phút`}
          sub="Cơ bụng, toàn thân, giãn cơ"
        />
        <GoalCard
          to="focus"
          title="Tập trung"
          value={p.focusMin}
          text={`${minutesText(t.focusSec)} / ${goals.focusMin} phút`}
          sub="Pomodoro, nghỉ cho thật"
        />
      </m.div>

      <div className="fh-home-water">
        <WaterToday />
        <WaterWeek />
        <WaterTips />
      </div>

      <div className="fh-home-cols">
        <section className="fh-card">
          <h3 className="fh-h3">Hôm nay đã tập</h3>
          {todaySessions.length ? (
            <ul className="fh-sessions">
              {todaySessions.map((s) => (
                <li key={s.id}>
                  <span className={`fh-kind is-${s.kind}`} aria-hidden />
                  <span>{exerciseName(s.kind, s.exercise)}</span>
                  <span className="fh-muted">
                    {new Date(s.startedAt).toTimeString().slice(0, 5)} · {minutesText(s.durationSec)}
                    {!s.done && ' · chưa xong'}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="fh-muted">Chưa có phiên nào. Bấm một mục tiêu ở trên để bắt đầu.</p>
          )}
        </section>
        <a className="fh-card fh-journal-cta" href={href('journal')}>
          <h3 className="fh-h3">Nhật ký</h3>
          <p className="fh-muted">
            {hasData(journal.get(today))
              ? 'Đã ghi hôm nay — bấm để xem xu hướng.'
              : 'Chưa ghi hôm nay: giấc ngủ, nước, cân nặng, tâm trạng — 30 giây thôi.'}
          </p>
          <span className="fh-link">
            Mở nhật ký <RightOutlined />
          </span>
        </a>
      </div>

      {!user && ready && (
        <p className="fh-muted fh-small fh-guest">
          Bạn đang tập khi chưa đăng nhập — phiên tập lưu tạm trên máy này, đăng nhập Google để đồng bộ sang
          máy khác.
        </p>
      )}
      <GoalEditor open={editing} onClose={() => setEditing(false)} />
    </div>
  )
}
