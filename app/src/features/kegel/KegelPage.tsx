/**
 * Trang Kegel `#/kegel` (PRD-000 mục 3.2) — chuyển GIỮ NGUYÊN nội dung artifact "Tập kiểm soát" của anh sang phong
 * cách Fox: 6 bài, đồng hồ siết / thả có vòng tiến độ + quả cầu, âm báo (siết 660 Hz + rung, thả 440 Hz, xong 880 /
 * 990 Hz) hoặc giọng đọc tiếng Việt (FH-013, app/voice.ts), mục tiêu 3 hiệp / ngày (đổi được ở Hôm nay), chuỗi ngày, biểu đồ 7 ngày, lộ trình 8 tuần, kỹ thuật kiểm
 * soát, tập đúng cách, khi nào gặp bác sĩ, sơ đồ cơ sàn chậu chạy theo nhịp (components/PelvicDiagram.tsx), phím tắt (Space, R, M, 1–6, ←→, ?, Esc).
 * Khác artifact: dữ liệu lưu theo tài khoản (đồng bộ máy), font từ máy (không Google Fonts), dừng giữa chừng ≥ 30
 * giây vẫn ghi phiên "chưa xong". Bài + nội dung: lib/exercises.ts. Tài liệu: docs/features/kegel.md.
 */
import {
  AimOutlined,
  CaretRightOutlined,
  CheckOutlined,
  FireOutlined,
  MedicineBoxOutlined,
  PauseOutlined,
  PauseCircleOutlined,
  ReloadOutlined,
  SoundOutlined,
  MutedOutlined,
  StopOutlined,
} from '@ant-design/icons'
import { App, Button, Collapse, Modal, Tooltip } from 'antd'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { buzz, chime, tick } from '@/app/chime'
import { useHashParam } from '@/app/hooks'
import { useSettings } from '@/app/settingsStore'
import { useRhythm, useSaveOnLeave } from '@/app/useRhythm'
import { useUser } from '@/app/userContext'
import { preloadVoice, speak, stopVoice } from '@/app/voice'
import PageHeader from '@/components/PageHeader'
import PelvicDiagram from '@/components/PelvicDiagram'
import RhythmStage from '@/components/RhythmStage'
import WeekBars from '@/components/WeekBars'
import { lastNDays } from '@/lib/dates'
import {
  KEGEL,
  KEGEL_DOCTOR,
  KEGEL_HOW,
  KEGEL_PATH,
  KEGEL_TECHNIQUES,
  type Exercise,
  findKegel,
} from '@/lib/exercises'
import { PHASE_FULL, phaseText, totalSec } from '@/lib/rhythm'
import { countDone, kegelSeries } from '@/lib/sessions'
import { clipForPhase } from '@/lib/voice'

const TECH_ICON = { stop: <StopOutlined />, hand: <PauseCircleOutlined />, mind: <AimOutlined /> }

/** Vòng mục tiêu hôm nay (x / 3 hiệp) */
function GoalRing({ value, goal }: { value: number; goal: number }) {
  const C = 2 * Math.PI * 42
  const f = Math.min(1, value / goal)
  return (
    <svg viewBox="0 0 100 100" className="fh-goal-ring" aria-hidden="true">
      <circle cx="50" cy="50" r="42" className="track" />
      <circle
        cx="50"
        cy="50"
        r="42"
        className="bar"
        strokeDasharray={C}
        strokeDashoffset={C * (1 - f)}
        transform="rotate(-90 50 50)"
      />
    </svg>
  )
}

export default function KegelPage() {
  const { message } = App.useApp()
  const { settings, update } = useSettings()
  const { today, byDay, sessions, streak, goals, addSession } = useUser()
  // `#/kegel?bai=…` (tìm kiếm PRD-007) → mở thẳng bài đó
  const bai = useHashParam('bai')
  const [cur, setCur] = useState<Exercise>(() => (bai && findKegel(bai)) || KEGEL[0])
  const [help, setHelp] = useState(false)

  const todaySets = byDay.get(today)?.kegelSets ?? 0
  const goal = goals.kegelSets
  const days = useMemo(() => lastNDays(today, 7), [today])
  const series = useMemo(() => kegelSeries(byDay, days), [byDay, days])
  const total = useMemo(() => countDone(sessions, 'kegel'), [sessions])

  useEffect(preloadVoice, [])

  const run = useRhythm(cur, {
    onPhase: (st) => {
      if (!settings.sound && !settings.vibrate) return
      const squeeze = PHASE_FULL[st.phase.kind] === 1
      if (settings.sound) {
        const beep = () => tick(squeeze ? 660 : 440)
        const clip = settings.voice ? clipForPhase(st.phase) : null
        if (clip) void speak(clip, beep)
        else beep()
      }
      if (squeeze && settings.vibrate) buzz()
    },
    onDone: (ms) => {
      if (settings.sound) chime()
      // đọc sau khi "ting ting" dứt
      if (settings.sound && settings.voice) void speak('xong', undefined, 0.8)
      addSession({
        kind: 'kegel',
        exercise: cur.id,
        startedAt: run.startedAt ?? Date.now() - ms,
        durationSec: Math.round(ms / 1000),
        reps: cur.reps,
        done: true,
      })
    },
  })

  /** Dừng hẳn: tập dở ≥ 30 giây thì vẫn ghi phiên "chưa xong" (UserProvider tự bỏ phiên ngắn) */
  const stopRun = useCallback(() => {
    stopVoice()
    if ((run.status === 'running' || run.status === 'paused') && run.startedAt)
      addSession({
        kind: 'kegel',
        exercise: cur.id,
        startedAt: run.startedAt,
        durationSec: Math.round(run.elapsedMs / 1000),
        reps: run.st.repsDone,
        done: false,
      })
    run.reset()
  }, [run, cur, addSession])

  useSaveOnLeave(stopRun)

  const pick = useCallback(
    (i: number, toast = false) => {
      stopRun()
      const next = KEGEL[(i + KEGEL.length) % KEGEL.length]
      setCur(next)
      if (toast) message.open({ content: `Bài: ${next.name}`, duration: 1.2, key: 'kegel' })
    },
    [stopRun, message],
  )

  const toggle = useCallback(() => {
    if (run.status !== 'running') return run.start()
    stopVoice()
    run.pause()
  }, [run])
  // tắt âm giữa câu → im ngay
  useEffect(() => {
    if (!settings.sound || !settings.voice) stopVoice()
  }, [settings.sound, settings.voice])
  // tìm kiếm khi đang ở trang Kegel → đổi bài (chỉ khi chưa tập dở)
  useEffect(() => {
    const k = bai ? findKegel(bai) : undefined
    if (k && run.status === 'idle') setCur(k)
    // chỉ khi tham số đổi — không chạy lại khi trạng thái bài đổi
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bai])

  // phím tắt như artifact — bỏ qua khi đang gõ trong ô nhập / có phím bổ trợ
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const t = e.target as HTMLElement | null
      if (t && (t.closest('input, textarea, [contenteditable="true"]') || t.closest('.ant-popover'))) return
      const k = e.key
      if (k === '?') {
        e.preventDefault()
        return setHelp((h) => !h)
      }
      if (help) return
      if (k === ' ' && !(t && t.closest('button, summary, [role="button"]'))) {
        e.preventDefault()
        toggle()
      } else if (k === 'r' || k === 'R') {
        e.preventDefault()
        stopRun()
        message.open({ content: 'Làm lại', duration: 1, key: 'kegel' })
      } else if (k === 'm' || k === 'M') {
        e.preventDefault()
        update({ sound: !settings.sound })
        message.open({ content: `Âm báo: ${settings.sound ? 'tắt' : 'bật'}`, duration: 1, key: 'kegel' })
      } else if (/^[1-6]$/.test(k)) {
        e.preventDefault()
        pick(Number(k) - 1, true)
      } else if (k === 'ArrowRight' || k === 'ArrowLeft') {
        e.preventDefault()
        pick(KEGEL.indexOf(cur) + (k === 'ArrowRight' ? 1 : -1), true)
      }
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [help, toggle, stopRun, pick, cur, settings.sound, update, message])

  const st = run.st
  const idle = run.status === 'idle'
  const done = run.status === 'done'
  const minutes = Math.round(totalSec(cur) / 6) / 10
  const title = idle ? 'Sẵn sàng' : done ? 'Tuyệt vời!' : phaseText(st.phase)
  const sub = idle
    ? 'Bấm Bắt đầu'
    : done
      ? 'Xong một hiệp. Nghỉ 1–2 phút nhé'
      : `${st.phaseLeft}s · lần ${st.rep + 1}/${cur.reps}${run.status === 'paused' ? ' · tạm dừng' : ''}`

  return (
    <div className="fh-page">
      <PageHeader
        title="Kegel"
        lead="Mỗi ngày vài phút, tiến bộ rõ sau 6–8 tuần."
        extra={
          <span className="fh-streak-chip" title="Ngày liên tiếp có bài hoàn thành">
            <FireOutlined /> {streak} ngày
          </span>
        }
      />

      <div className="fh-train-grid">
        <section className="fh-trainer" aria-label="Bài tập Kegel">
          <div className="fh-chips" role="group" aria-label="Chọn bài tập">
            {KEGEL.map((l, i) => (
              <button key={l.id} type="button" aria-pressed={l === cur} onClick={() => pick(i)}>
                {l.name}
              </button>
            ))}
          </div>
          <RhythmStage
            progress={done ? 1 : st.progress}
            full={idle || done ? 0 : PHASE_FULL[st.phase.kind]}
            transitionSec={Math.min(st.phase.sec, 1.2)}
            title={title}
            sub={sub}
          />
          <p className="fh-trainer-desc">{cur.desc}</p>
          <div className="fh-trainer-ctl">
            <Tooltip title="Làm lại (R)">
              <button type="button" className="fh-round" aria-label="Làm lại" onClick={stopRun}>
                <ReloadOutlined />
              </button>
            </Tooltip>
            <button type="button" className="fh-go" onClick={toggle}>
              {run.status === 'running' ? <PauseOutlined /> : <CaretRightOutlined />}
              <span>
                {run.status === 'running' ? 'Tạm dừng' : run.status === 'paused' ? 'Tiếp tục' : 'Bắt đầu'}
              </span>
            </button>
            <Tooltip title="Âm báo (M)">
              <button
                type="button"
                className="fh-round"
                aria-pressed={settings.sound}
                aria-label="Âm báo"
                onClick={() => update({ sound: !settings.sound })}
              >
                {settings.sound ? <SoundOutlined /> : <MutedOutlined />}
              </button>
            </Tooltip>
          </div>
          <div className="fh-trainer-meta">
            {cur.reps} lần · khoảng {minutes} phút mỗi hiệp ·{' '}
            <button type="button" className="fh-link-btn" onClick={() => setHelp(true)}>
              Phím tắt <kbd>?</kbd>
            </button>
          </div>
          {run.wakeLock === false && run.status === 'running' && (
            <p className="fh-trainer-warn">
              Trình duyệt này không giữ được màn hình sáng — đừng tắt màn hình khi đang tập.
            </p>
          )}
        </section>

        <aside className="fh-side">
          <div className="fh-card fh-goal">
            <GoalRing value={todaySets} goal={goal} />
            <div>
              <b>
                {todaySets}/{goal}
              </b>
              <p>
                hiệp hôm nay.{' '}
                {todaySets >= goal ? 'Đã đạt mục tiêu!' : todaySets ? 'Sắp xong rồi!' : 'Bắt đầu thôi!'}
              </p>
            </div>
            {todaySets >= goal && <CheckOutlined className="fh-goal-ok" aria-label="Đạt mục tiêu" />}
          </div>
          <div className="fh-card fh-pelvis-card">
            <h3 className="fh-h3">Cơ đang làm gì</h3>
            <PelvicDiagram
              lift={!idle && !done && st.phase.kind === 'squeeze'}
              transitionSec={Math.min(st.phase.sec, 1.2)}
            />
            <p className="fh-muted fh-small">
              {!idle && !done && st.phase.kind === 'squeeze'
                ? 'Siết: kéo cơ sàn chậu lên và vào trong, như nhịn tiểu — bụng, mông, đùi vẫn thả lỏng.'
                : 'Thả: cơ hạ xuống, mềm hẳn ra. Thả lỏng quan trọng ngang với siết.'}
            </p>
          </div>
          <div className="fh-nums">
            <div>
              <b>{streak}</b>
              <span>ngày liên tiếp</span>
            </div>
            <div>
              <b>{total}</b>
              <span>hiệp trong 90 ngày</span>
            </div>
          </div>
          <div className="fh-card">
            <h3 className="fh-h3">7 ngày gần nhất</h3>
            <WeekBars days={days} values={series} goal={goal} unit="hiệp" today={today} />
          </div>
        </aside>
      </div>

      <section className="fh-sec">
        <h2 className="fh-h2">Lộ trình 8 tuần</h2>
        <ol className="fh-path">
          {KEGEL_PATH.map(([t, d], i) => (
            <li key={t} className="fh-card">
              <span className="fh-path-n">{i + 1}</span>
              <b>{t}</b>
              <p>{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="fh-sec">
        <h2 className="fh-h2">Kỹ thuật kiểm soát</h2>
        <Collapse
          className="fh-acc"
          defaultActiveKey={['0']}
          expandIconPosition="end"
          items={KEGEL_TECHNIQUES.map((t, i) => ({
            key: String(i),
            label: (
              <span className="fh-acc-label">
                <span className="fh-acc-ic">{TECH_ICON[t.icon]}</span>
                {t.title}
              </span>
            ),
            children: (
              <ol className="fh-acc-steps">
                {t.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            ),
          }))}
        />
      </section>

      <section className="fh-sec fh-tips">
        <div className="fh-card">
          <h3 className="fh-h3">
            <CheckOutlined className="fh-accent" /> Tập đúng cách
          </h3>
          <ul>
            {KEGEL_HOW.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
        <div className="fh-card fh-doctor">
          <h3 className="fh-h3">
            <MedicineBoxOutlined /> Khi nào nên gặp bác sĩ
          </h3>
          <ul>
            {KEGEL_DOCTOR.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      </section>

      <Modal open={help} onCancel={() => setHelp(false)} footer={null} title="Phím tắt" width={420}>
        <dl className="fh-keys">
          <dt>
            <kbd>Space</kbd>
          </dt>
          <dd>Bắt đầu / tạm dừng</dd>
          <dt>
            <kbd>R</kbd>
          </dt>
          <dd>Làm lại hiệp</dd>
          <dt>
            <kbd>M</kbd>
          </dt>
          <dd>Bật / tắt âm báo</dd>
          <dt>
            <kbd>1</kbd>–<kbd>6</kbd>
          </dt>
          <dd>Chọn bài: Cơ bản, Trung bình, Nâng cao, Nhanh, Thả lỏng, Thở</dd>
          <dt>
            <kbd>←</kbd> <kbd>→</kbd>
          </dt>
          <dd>Chuyển bài trước / sau</dd>
          <dt>
            <kbd>?</kbd>
          </dt>
          <dd>Mở / đóng bảng này</dd>
          <dt>
            <kbd>Esc</kbd>
          </dt>
          <dd>Đóng bảng</dd>
        </dl>
        <Button type="primary" block onClick={() => setHelp(false)}>
          Đã hiểu
        </Button>
      </Modal>
    </div>
  )
}
