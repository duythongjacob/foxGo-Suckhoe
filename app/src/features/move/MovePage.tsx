/**
 * Trang Vận động `#/van-dong` (PRD-001): 4 buổi có sẵn (mức Dễ / Vừa), mục tiêu phút vận động hôm nay + 7 ngày,
 * thư viện ~24 động tác có hình động tự vẽ lọc theo nhóm (Bụng / Chân · mông / Giãn cơ), tập lẻ một động tác, lưu ý
 * an toàn. Bấm Bắt đầu / Tập → màn tập (WorkoutPlayer) thay chỗ danh sách buổi. Mức lưu localStorage `fh.move`.
 * Dữ liệu: lib/moves.ts, lib/routines.ts. Tài liệu: docs/features/van-dong.md.
 */
import { CaretRightOutlined, CheckOutlined, FireOutlined, SafetyOutlined } from '@ant-design/icons'
import { Segmented } from 'antd'
import { useEffect, useMemo, useState } from 'react'
import { useHashParam } from '@/app/hooks'
import { useUser } from '@/app/userContext'
import MoveFigure from '@/components/MoveFigure'
import PageHeader from '@/components/PageHeader'
import WeekBars from '@/components/WeekBars'
import { lastNDays } from '@/lib/dates'
import { doseLabel, findMove, GROUPS, MOVES, type Move, type MoveGroup } from '@/lib/moves'
import {
  LEVELS,
  MOVE_SAFETY,
  ROUTINES,
  routineSteps,
  singleSteps,
  stepsSec,
  type Level,
  type Step,
} from '@/lib/routines'
import { minutesText, moveSeries } from '@/lib/sessions'
import WorkoutPlayer from './WorkoutPlayer'

const LEVEL_KEY = 'fh.move'

function readLevel(): Level {
  try {
    return localStorage.getItem(LEVEL_KEY) === 'easy' ? 'easy' : 'normal'
  } catch {
    return 'normal'
  }
}

interface Playing {
  title: string
  exercise: string
  steps: Step[]
}

function MoveCard({ move, onTry }: { move: Move; onTry: () => void }) {
  return (
    <article className="fh-card fh-move" id={`dong-tac-${move.id}`}>
      <div className="fh-move-stage">
        <MoveFigure move={move} />
      </div>
      <div className="fh-move-body">
        <div className="fh-move-top">
          <h3 className="fh-h3">{move.name}</h3>
          <span className="fh-tag">{GROUPS[move.group]}</span>
        </div>
        <div className="fh-muted fh-small">{doseLabel(move)}</div>
        <h4 className="fh-move-h">Làm đúng</h4>
        <ol>
          {move.how.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <h4 className="fh-move-h">Lỗi hay gặp</h4>
        <ul>
          {move.wrong.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        {move.easy && <p className="fh-move-easy">{move.easy}</p>}
        <button type="button" className="fh-move-try" onClick={onTry}>
          <CaretRightOutlined /> Tập
        </button>
      </div>
    </article>
  )
}

export default function MovePage() {
  const { today, byDay, streak, goals } = useUser()
  const [level, setLevelState] = useState<Level>(readLevel)
  const [group, setGroup] = useState<MoveGroup | 'all'>('all')
  const [playing, setPlaying] = useState<Playing | null>(null)

  // `#/van-dong?dong=plank` / `?buoi=abs7` (tìm kiếm PRD-007) → hiện đủ động tác, cuộn tới thẻ và nháy viền
  const dong = useHashParam('dong')
  const buoi = useHashParam('buoi')
  useEffect(() => {
    const id = dong ? `dong-tac-${dong}` : buoi ? `buoi-${buoi}` : null
    if (!id) return
    if (dong) setGroup('all')
    // đợi một nhịp vẽ (đổi nhóm, useRoute cuộn về đầu trang) rồi mới cuộn tới thẻ
    const t = setTimeout(() => {
      const el = document.getElementById(id)
      if (!el) return
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      el.classList.add('is-flash')
      setTimeout(() => el.classList.remove('is-flash'), 1600)
    }, 120)
    return () => clearTimeout(t)
  }, [dong, buoi])

  const setLevel = (l: Level) => {
    setLevelState(l)
    try {
      localStorage.setItem(LEVEL_KEY, l)
    } catch {
      // trình duyệt chặn lưu trữ → chỉ nhớ trong phiên
    }
  }

  const todayMin = Math.round((byDay.get(today)?.moveSec ?? 0) / 60)
  const days = useMemo(() => lastNDays(today, 7), [today])
  const series = useMemo(() => moveSeries(byDay, days), [byDay, days])
  const shown = group === 'all' ? MOVES : MOVES.filter((m) => m.group === group)

  const play = (p: Playing) => {
    setPlaying(p)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="fh-page">
      <PageHeader
        title="Vận động"
        lead="Thể dục, cơ bụng, giãn cơ tại nhà — không cần dụng cụ, nhìn hình là làm được."
        extra={
          <span className="fh-streak-chip" title="Ngày liên tiếp có bài hoàn thành">
            <FireOutlined /> {streak} ngày
          </span>
        }
      />

      <div className="fh-train-grid">
        {playing ? (
          <WorkoutPlayer
            key={playing.exercise + playing.steps.length}
            title={playing.title}
            exercise={playing.exercise}
            steps={playing.steps}
            onClose={() => setPlaying(null)}
          />
        ) : (
          <section className="fh-routines" aria-label="Buổi tập có sẵn">
            <div className="fh-card-head">
              <h2 className="fh-h2">Buổi tập</h2>
              <Segmented
                value={level}
                onChange={(v) => setLevel(v as Level)}
                options={(Object.keys(LEVELS) as Level[]).map((k) => ({ value: k, label: LEVELS[k] }))}
                aria-label="Mức tập"
              />
            </div>
            {ROUTINES.map((r) => {
              const steps = routineSteps(r, level)
              const first = findMove(r.moves[0])
              return (
                <div key={r.id} className="fh-card fh-routine" id={`buoi-${r.id}`}>
                  {first && (
                    <div className="fh-routine-fig">
                      <MoveFigure move={first} still size="sm" />
                    </div>
                  )}
                  <div className="fh-routine-text">
                    <b>{r.name}</b>
                    <span className="fh-muted fh-small">
                      {r.moves.length} động tác · {r.work[level]} giây tập / {r.rest[level]} giây nghỉ ·{' '}
                      {minutesText(stepsSec(steps))}
                    </span>
                    <span className="fh-muted fh-small">{r.desc}</span>
                  </div>
                  <button
                    type="button"
                    className="fh-routine-go"
                    aria-label={`Bắt đầu ${r.name}`}
                    onClick={() => play({ title: r.name, exercise: r.id, steps })}
                  >
                    <CaretRightOutlined />
                  </button>
                </div>
              )
            })}
          </section>
        )}

        <aside className="fh-side">
          <div className="fh-card fh-goal">
            <div>
              <b>
                {todayMin}/{goals.moveMin}
              </b>
              <p>
                phút vận động hôm nay.{' '}
                {todayMin >= goals.moveMin ? 'Đã đạt mục tiêu!' : 'Một buổi ngắn là đủ.'}
              </p>
            </div>
            {todayMin >= goals.moveMin && <CheckOutlined className="fh-goal-ok" aria-label="Đạt mục tiêu" />}
          </div>
          <div className="fh-card">
            <h3 className="fh-h3">7 ngày gần nhất</h3>
            <WeekBars days={days} values={series} goal={goals.moveMin} unit="phút" today={today} />
          </div>
          <div className="fh-card fh-doctor">
            <h3 className="fh-h3">
              <SafetyOutlined /> Tập an toàn
            </h3>
            <ul>
              {MOVE_SAFETY.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      <section className="fh-sec">
        <div className="fh-card-head">
          <h2 className="fh-h2">Thư viện động tác</h2>
        </div>
        <div className="fh-chips" role="group" aria-label="Lọc theo nhóm">
          <button type="button" aria-pressed={group === 'all'} onClick={() => setGroup('all')}>
            Tất cả · {MOVES.length}
          </button>
          {(Object.keys(GROUPS) as MoveGroup[]).map((g) => (
            <button key={g} type="button" aria-pressed={group === g} onClick={() => setGroup(g)}>
              {GROUPS[g]}
            </button>
          ))}
        </div>
        <div className="fh-moves">
          {shown.map((m) => (
            <MoveCard
              key={m.id}
              move={m}
              onTry={() => play({ title: m.name, exercise: `one:${m.id}`, steps: singleSteps(m, level) })}
            />
          ))}
        </div>
        <p className="fh-muted fh-small">
          Hình minh họa tự vẽ, không thay hướng dẫn của huấn luyện viên. Khuyến nghị chung (WHO 2020): người
          lớn vận động vừa ≥ 150 phút mỗi tuần và tập sức cơ ≥ 2 ngày mỗi tuần.
        </p>
      </section>
    </div>
  )
}
