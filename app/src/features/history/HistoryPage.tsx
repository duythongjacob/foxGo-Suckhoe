/**
 * Lịch sử `#/lich-su` (PRD-000 mục 3.7): dải 30 ngày (ô đậm = có bài hoàn thành), số liệu 30 ngày theo loại bài,
 * danh sách phiên theo ngày (mới nhất trước). Dữ liệu 90 ngày gần nhất (UserProvider). Tài liệu: docs/features/lich-su.md.
 */
import { FireOutlined } from '@ant-design/icons'
import { useMemo } from 'react'
import { useUser } from '@/app/userContext'
import EmptyState from '@/components/EmptyState'
import PageHeader from '@/components/PageHeader'
import { dateVN, dayMonth, lastNDays, weekdayShort } from '@/lib/dates'
import { exerciseName } from '@/lib/exercises'
import { href } from '@/lib/route'
import { minutesText } from '@/lib/sessions'
import type { IsoDate, Session } from '@/lib/types'

export default function HistoryPage() {
  const { today, sessions, byDay, streak } = useUser()
  const days = useMemo(() => lastNDays(today, 30), [today])
  const month = useMemo(() => {
    const set = new Set(days)
    const s = sessions.filter((x) => set.has(x.date))
    return {
      active: days.filter((d) => byDay.get(d)?.active).length,
      kegel: s.filter((x) => x.kind === 'kegel' && x.done).length,
      calm: s.filter((x) => x.kind === 'breath' || x.kind === 'meditate').reduce((a, x) => a + x.durationSec, 0),
      focus: s.filter((x) => x.kind === 'focus').reduce((a, x) => a + x.durationSec, 0),
      move: s.filter((x) => x.kind === 'move').reduce((a, x) => a + x.durationSec, 0),
    }
  }, [days, sessions, byDay])
  const grouped = useMemo(() => {
    const m = new Map<IsoDate, Session[]>()
    for (const s of [...sessions].sort((a, b) => b.startedAt - a.startedAt)) m.set(s.date, [...(m.get(s.date) ?? []), s])
    return [...m.entries()]
  }, [sessions])

  return (
    <div className="fh-page">
      <PageHeader
        title="Lịch sử"
        lead="30 ngày gần nhất — ô đậm là ngày có bài hoàn thành."
        extra={
          <span className="fh-streak-chip">
            <FireOutlined /> {streak} ngày liên tiếp
          </span>
        }
      />
      <section className="fh-card">
        <div className="fh-heat" role="img" aria-label={`${month.active} trên 30 ngày có bài hoàn thành`}>
          {days.map((d) => {
            const t = byDay.get(d)
            return (
              <span
                key={d}
                className={`${t?.active ? 'is-on' : t?.sessions ? 'is-some' : ''}${d === today ? ' is-today' : ''}`}
                title={`${dayMonth(d)}: ${t?.sessions ?? 0} phiên`}
              />
            )
          })}
        </div>
        <div className="fh-nums fh-nums-5">
          <div>
            <b>{month.active}/30</b>
            <span>ngày có tập</span>
          </div>
          <div>
            <b>{month.kegel}</b>
            <span>hiệp Kegel</span>
          </div>
          <div>
            <b>{minutesText(month.calm)}</b>
            <span>thở & thiền</span>
          </div>
          <div>
            <b>{minutesText(month.move)}</b>
            <span>vận động</span>
          </div>
          <div>
            <b>{minutesText(month.focus)}</b>
            <span>tập trung</span>
          </div>
        </div>
      </section>

      {grouped.length ? (
        <section className="fh-sec">
          {grouped.map(([d, list]) => (
            <div key={d} className="fh-day">
              <h3 className="fh-h3">
                {d === today ? 'Hôm nay' : `${weekdayShort(d)}, ${dateVN(d)}`}
                <span className="fh-muted fh-small"> · {list.length} phiên</span>
              </h3>
              <ul className="fh-sessions">
                {list.map((s) => (
                  <li key={s.id}>
                    <span className={`fh-kind is-${s.kind}`} aria-hidden />
                    <span>{exerciseName(s.kind, s.exercise)}</span>
                    <span className="fh-muted">
                      {new Date(s.startedAt).toTimeString().slice(0, 5)} · {minutesText(s.durationSec)}
                      {!s.done && ' · chưa xong'}
                      {s.stressBefore && s.stressAfter ? ` · căng thẳng ${s.stressBefore} → ${s.stressAfter}` : ''}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ) : (
        <EmptyState
          title="Chưa có phiên tập nào"
          text="Tập một bài Kegel hoặc thở 2 phút — lịch sử sẽ hiện ở đây."
          action={<a href={href('kegel')}>Bắt đầu với Kegel</a>}
        />
      )}
    </div>
  )
}
