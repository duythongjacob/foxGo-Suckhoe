/**
 * Chế độ "Thả lỏng" của trang Meditation (PRD-002 mục 3.2): Thả lỏng cơ tiến dần · Quét cơ thể 5 / 10 phút ·
 * 5-4-3-2-1. Hai bài đầu chạy trên máy nhịp (lib/relax.ts dựng chương trình, mỗi pha có vùng + lời nhắc riêng),
 * hình người BodyMap sáng đúng vùng; 5-4-3-2-1 là 5 bước bấm "Tiếp" (chữ gõ vào ô KHÔNG được lưu).
 * Mức căng thẳng 1–5 hỏi trước & sau (bỏ qua được) → ghi `stressBefore` / `stressAfter` trên phiên `kind:
 * 'meditate'`. Xong bài thì chờ câu trả lời "sau" rồi mới lưu; rời trang / đổi bài trước khi trả lời → lưu luôn,
 * không có "sau". Tài liệu: docs/features/giam-stress.md.
 */
import {
  CaretRightOutlined,
  CheckOutlined,
  EyeOutlined,
  LeftOutlined,
  PauseOutlined,
  ReloadOutlined,
  RightOutlined,
} from '@ant-design/icons'
import { Input, Progress, Tooltip } from 'antd'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AmbientInline } from '@/app/AmbientButton'
import { bell, buzz, chime, tick } from '@/app/chime'
import { useHashParam } from '@/app/hooks'
import { useSettings } from '@/app/settingsStore'
import { useRhythm, useSaveOnLeave } from '@/app/useRhythm'
import { useUser, type NewSession } from '@/app/userContext'
import BodyMap from '@/components/BodyMap'
import { mmss } from '@/lib/ambient'
import { phaseText } from '@/lib/rhythm'
import {
  GROUNDING,
  pmrProgram,
  RELAX_NAMES,
  scanProgram,
  STRESS_LEVELS,
  type RelaxProgram,
  type Sense,
} from '@/lib/relax'

type RelaxId = 'pmr' | 'scan5' | 'scan10' | 'ground'

const LIST: { id: RelaxId; desc: string }[] = [
  {
    id: 'pmr',
    desc: 'Siết 5 giây rồi thả 15 giây từng nhóm cơ, từ bàn chân lên trán — nhận ra chỗ mình đang gồng. ~6 phút.',
  },
  {
    id: 'scan5',
    desc: 'Chú ý lần lượt từng vùng từ đỉnh đầu xuống bàn chân, chỉ quan sát, không cần thay đổi gì.',
  },
  { id: 'scan10', desc: 'Như bản 5 phút nhưng chậm hơn — hợp để nằm trước khi ngủ, bật thêm tiếng mưa.' },
  {
    id: 'ground',
    desc: 'Kéo chú ý về hiện tại khi lo âu, bồn chồn: 5 thứ thấy, 4 chạm, 3 nghe, 2 ngửi, 1 nếm.',
  },
]

/** Hàng 5 nút mức căng thẳng + Bỏ qua */
export function StressCheck({
  title,
  value,
  onPick,
  skipLabel = 'Bỏ qua',
}: {
  title: string
  value?: number
  onPick: (v: number | undefined) => void
  skipLabel?: string
}) {
  return (
    <div className="fh-stress" role="group" aria-label={title}>
      <span className="fh-stress-q">{title}</span>
      <div className="fh-stress-row">
        {STRESS_LEVELS.map((l) => (
          <button
            key={l.v}
            type="button"
            aria-pressed={value === l.v}
            className={`lv-${l.v}`}
            onClick={() => onPick(value === l.v ? undefined : l.v)}
          >
            <b>{l.v}</b>
            <span>{l.label}</span>
          </button>
        ))}
      </div>
      <button type="button" className="fh-link-btn" onClick={() => onPick(undefined)}>
        {skipLabel}
      </button>
    </div>
  )
}

/** Biểu tượng giác quan vẽ bằng SVG (không dùng emoji làm icon — quy ước code) */
function SenseIcon({ sense }: { sense: Sense }) {
  if (sense === 'eye') return <EyeOutlined />
  const paths: Record<Exclude<Sense, 'eye'>, string> = {
    hand: 'M8 13V5.5a1.5 1.5 0 0 1 3 0V11 M11 11V4a1.5 1.5 0 0 1 3 0v7 M14 11V5a1.5 1.5 0 0 1 3 0v7 M17 12V8a1.5 1.5 0 0 1 3 0v6c0 4-3 7-7 7s-6-2-7.5-5L4 13a1.5 1.5 0 0 1 2.5-1.6L8 13',
    ear: 'M7 9a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-6 0 M10 9a2 2 0 0 1 4 0',
    nose: 'M12 3v10l-3 3a2 2 0 0 0 2 3h2a2 2 0 0 0 2-3 M9 16h0 M15 16h0',
    mouth: 'M5 12c2 4 12 4 14 0 M5 12c3-2 5-2 7-1 2-1 4-1 7 1',
  }
  return (
    <svg
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={paths[sense]} />
    </svg>
  )
}

/** Thả lỏng cơ / quét cơ thể (máy nhịp) */
function TimedRelax({
  id,
  before,
  onFinish,
}: {
  id: 'pmr' | 'scan5' | 'scan10'
  before?: number
  onFinish: (s: NewSession) => void
}) {
  const { settings } = useSettings()
  const { addSession } = useUser()
  const program = useMemo<RelaxProgram>(
    () => (id === 'pmr' ? pmrProgram() : scanProgram(id === 'scan5' ? 5 : 10)),
    [id],
  )
  const total = program.phases.reduce((a, p) => a + p.sec, 0)
  const run = useRhythm(program, {
    onPhase: (st) => {
      if (id === 'pmr') {
        if (st.phase.kind === 'squeeze') {
          if (settings.sound) tick(660)
          if (settings.vibrate) buzz(60)
        } else if (st.phase.kind === 'release' && settings.sound) tick(440)
      } else if (settings.sound) bell(1)
    },
    onDone: (ms) => {
      if (settings.sound) (id === 'pmr' ? chime : () => bell(3))()
      onFinish({
        kind: 'meditate',
        exercise: id,
        startedAt: run.startedAt ?? Date.now() - ms,
        durationSec: Math.round((ms - run.skippedMs) / 1000),
        reps: program.phases.length,
        done: true,
        stressBefore: before,
      })
    },
  })
  const stop = useCallback(() => {
    if ((run.status === 'running' || run.status === 'paused') && run.startedAt)
      addSession({
        kind: 'meditate',
        exercise: id,
        startedAt: run.startedAt,
        durationSec: Math.round((run.elapsedMs - run.skippedMs) / 1000),
        done: false,
        stressBefore: before,
      })
    run.reset()
  }, [run, id, before, addSession])
  useSaveOnLeave(stop)

  const st = run.st
  const idle = run.status === 'idle'
  const i = idle ? 0 : st.phaseIndex
  const tense = !idle && st.phase.kind === 'squeeze'
  const left = Math.max(0, Math.ceil(total - run.elapsedMs / 1000))
  return (
    <>
      <div className="fh-relax-stage">
        <BodyMap
          active={idle ? [] : (program.regions[i] ?? [])}
          tense={tense}
          label={idle ? 'Hình người' : `Đang tập: ${phaseText(st.phase)}`}
        />
        <div className="fh-relax-read" aria-live="polite">
          <span className={`fh-relax-kind${tense ? ' is-tense' : ''}`}>
            {idle ? RELAX_NAMES[id] : run.status === 'paused' ? 'Tạm dừng' : `${st.phaseLeft}s`}
          </span>
          <b>{idle ? 'Sẵn sàng' : phaseText(st.phase)}</b>
          <p>{idle ? 'Ngồi hoặc nằm thoải mái. Bấm Bắt đầu.' : program.cues[i]}</p>
          <span className="fh-muted fh-small">còn {mmss(left)}</span>
        </div>
      </div>
      <Progress
        percent={Math.round(st.progress * 100)}
        showInfo={false}
        size="small"
        className="fh-player-bar"
      />
      <div className="fh-trainer-ctl">
        <Tooltip title="Làm lại">
          <button type="button" className="fh-round" aria-label="Làm lại" onClick={stop}>
            <ReloadOutlined />
          </button>
        </Tooltip>
        <button
          type="button"
          className="fh-go"
          onClick={() => (run.status === 'running' ? run.pause() : run.start())}
        >
          {run.status === 'running' ? <PauseOutlined /> : <CaretRightOutlined />}
          <span>
            {run.status === 'running' ? 'Tạm dừng' : run.status === 'paused' ? 'Tiếp tục' : 'Bắt đầu'}
          </span>
        </button>
        {id === 'pmr' && !idle ? (
          <Tooltip title="Bỏ qua nhóm này">
            <button
              type="button"
              className="fh-round"
              aria-label="Bỏ qua nhóm này"
              onClick={() => {
                // nhảy tới pha "Tiếp: …" của nhóm sau = cộng phần còn lại của nhóm hiện tại
                const per = 3
                const g = Math.floor((st.phaseIndex - 1) / per)
                const nextStart = 1 + (g + 1) * per
                run.seek(program.phases.slice(0, nextStart).reduce((a, p) => a + p.sec, 0) * 1000)
              }}
            >
              <RightOutlined />
            </button>
          </Tooltip>
        ) : (
          <span className="fh-round-gap" aria-hidden />
        )}
      </div>
    </>
  )
}

/** 5-4-3-2-1 — bấm Tiếp từng bước */
function Grounding({ before, onFinish }: { before?: number; onFinish: (s: NewSession) => void }) {
  const [step, setStep] = useState(-1)
  const [note, setNote] = useState('')
  const t0 = useRef(0)
  const { addSession } = useUser()
  useSaveOnLeave(() => {
    if (step >= 0 && t0.current)
      addSession({
        kind: 'meditate',
        exercise: 'ground',
        startedAt: t0.current,
        durationSec: Math.round((Date.now() - t0.current) / 1000),
        reps: step,
        done: false,
        stressBefore: before,
      })
  })
  const go = (n: number) => {
    setNote('')
    if (n >= GROUNDING.length) {
      t0.current = t0.current || Date.now()
      const s: NewSession = {
        kind: 'meditate',
        exercise: 'ground',
        startedAt: t0.current,
        durationSec: Math.round((Date.now() - t0.current) / 1000),
        reps: GROUNDING.length,
        done: true,
        stressBefore: before,
      }
      t0.current = 0 // đã chuyển cho onFinish → rời trang không lưu lần nữa
      setStep(-1)
      onFinish(s)
      return
    }
    if (n === 0 && step < 0) t0.current = Date.now()
    setStep(Math.max(0, n))
  }
  const g = step >= 0 ? GROUNDING[step] : null
  return (
    <>
      <div className="fh-ground" aria-live="polite">
        {g ? (
          <>
            <div className="fh-ground-steps" aria-hidden>
              {GROUNDING.map((x, k) => (
                <span key={x.n} className={k < step ? 'is-done' : k === step ? 'is-on' : ''}>
                  {x.n}
                </span>
              ))}
            </div>
            <span className="fh-ground-ic">
              <SenseIcon sense={g.sense} />
            </span>
            <b>
              Gọi tên {g.n} {g.text}
            </b>
            <p className="fh-muted">{g.hint}</p>
            <Input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ghi nhanh nếu muốn (không lưu lại)"
              aria-label="Ghi nhanh, không lưu"
              autoComplete="off"
            />
          </>
        ) : (
          <>
            <span className="fh-ground-ic">
              <SenseIcon sense="eye" />
            </span>
            <b>5-4-3-2-1</b>
            <p className="fh-muted">Không cần vội. Mỗi bước nói thầm hoặc nói to tên từng thứ.</p>
          </>
        )}
      </div>
      <div className="fh-trainer-ctl">
        {g ? (
          <button
            type="button"
            className="fh-round"
            aria-label="Quay lại"
            onClick={() => go(step - 1)}
            disabled={step === 0}
          >
            <LeftOutlined />
          </button>
        ) : (
          <span className="fh-round-gap" aria-hidden />
        )}
        <button type="button" className="fh-go" onClick={() => go(step + 1)}>
          {g ? <RightOutlined /> : <CaretRightOutlined />}
          <span>{g ? (step === GROUNDING.length - 1 ? 'Xong' : 'Tiếp') : 'Bắt đầu'}</span>
        </button>
        <span className="fh-round-gap" aria-hidden />
      </div>
    </>
  )
}

export default function RelaxTrainer() {
  const { addSession } = useUser()
  // `#/tho?bai=scan10` (tìm kiếm PRD-007) → mở thẳng bài thả lỏng
  const bai = useHashParam('bai')
  const isRelax = (x: string | null): x is RelaxId => !!x && LIST.some((l) => l.id === x)
  const [cur, setCur] = useState<RelaxId>(() => (isRelax(bai) ? bai : 'pmr'))
  const [before, setBefore] = useState<number | undefined>()
  /** Phiên vừa xong, chờ câu "sau" */
  const [pending, setPending] = useState<NewSession | null>(null)
  const [result, setResult] = useState<{ before?: number; after?: number } | null>(null)
  const pendingRef = useRef(pending)
  pendingRef.current = pending

  const flush = useCallback(
    (after?: number) => {
      const p = pendingRef.current
      if (!p) return
      addSession({ ...p, stressAfter: after })
      setResult({ before: p.stressBefore, after })
      setPending(null)
      setBefore(undefined)
    },
    [addSession],
  )
  // rời trang khi chưa trả lời "sau" → vẫn lưu phiên
  useSaveOnLeave(() => flush(undefined))

  const pick = (id: RelaxId) => {
    flush(undefined)
    setResult(null)
    setCur(id)
  }
  useEffect(() => {
    if (isRelax(bai) && bai !== cur) pick(bai)
    // chỉ khi tham số đổi
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bai])
  const onFinish = (s: NewSession) => {
    setResult(null)
    setPending(s)
  }

  return (
    <section className="fh-trainer fh-relax" aria-label="Thả lỏng">
      <div className="fh-chips" role="group" aria-label="Chọn bài thả lỏng">
        {LIST.map((l) => (
          <button key={l.id} type="button" aria-pressed={l.id === cur} onClick={() => pick(l.id)}>
            {RELAX_NAMES[l.id]}
          </button>
        ))}
      </div>

      {pending ? (
        <div className="fh-relax-done">
          <CheckOutlined className="fh-player-ok" aria-hidden />
          <b>Xong {RELAX_NAMES[cur]}</b>
          <StressCheck title="Giờ bạn thấy thế nào?" onPick={flush} skipLabel="Bỏ qua, lưu luôn" />
        </div>
      ) : (
        <>
          {cur === 'ground' ? (
            <Grounding key="ground" before={before} onFinish={onFinish} />
          ) : (
            <TimedRelax key={cur} id={cur} before={before} onFinish={onFinish} />
          )}
          {result ? (
            <p className="fh-trainer-desc">
              Đã lưu.
              {result.before && result.after
                ? ` Căng thẳng ${result.before} → ${result.after}${result.after < result.before ? ' — tốt lắm!' : '.'}`
                : ''}
            </p>
          ) : (
            <StressCheck
              title="Lúc này bạn căng thẳng thế nào? (tùy chọn)"
              value={before}
              onPick={setBefore}
            />
          )}
          <p className="fh-trainer-desc">{LIST.find((l) => l.id === cur)?.desc}</p>
        </>
      )}
      <div className="fh-trainer-meta">
        <AmbientInline />
      </div>
    </section>
  )
}
