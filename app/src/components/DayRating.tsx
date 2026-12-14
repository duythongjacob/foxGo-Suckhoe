/**
 * Bộ chấm "Hôm nay thế nào?" (PRD-005): 4 tiêu chí (Tâm trạng · Năng lượng · Giấc ngủ · Căng thẳng), mỗi tiêu chí một
 * **thanh kéo 5 nấc chữ** xếp tệ → tốt (VD "Rất buồn · Buồn · Bình thường · Vui · Tuyệt") — anh chốt 14/12/2026: "dạng
 * kéo cho đẹp, mỗi lần kéo sẽ tới khoảng text" (trước đó là nút chữ, trước nữa 10 nút số). Nấc thứ i → lưu điểm 1–10
 * quy đổi (`choiceValue`, lib/dayRating.ts). Dòng kết quả "7,5/10 · Tốt" (`DayResult`).
 *
 * Thanh = `<input type="range">` 0–4 (kéo chuột / chạm / phím mũi tên, trình đọc màn hình đọc `aria-valuetext` = chữ).
 * Kéo chỉ đổi hình trên máy, **thả tay mới lưu** (sự kiện "change" gốc — Hôm nay ghi Firestore mỗi lần lưu, không ghi
 * liên tục khi kéo); phím mũi tên lưu từng nấc. Chưa chấm: ẩn núm, chạm / kéo đâu thì chấm nấc đó. Bấm chữ dưới thanh = chọn nấc;
 * nút × = bỏ chấm. Dùng ở Hôm nay (`DayResult` đặt trên đầu thẻ) và Nhật ký (lưu cùng nút Lưu).
 * Tài liệu: docs/features/danh-gia-ngay.md.
 */
import { CloseOutlined } from '@ant-design/icons'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import type { JournalEntry } from '@/lib/types'
import {
  choiceIndex,
  choiceValue,
  CRITERIA,
  dayScore,
  levelLabel,
  ratedCount,
  toLevel,
  vn1,
  type Criterion,
  type CriterionKey,
} from '@/lib/dayRating'

function RateSlider({
  c,
  cur,
  onPick,
}: {
  c: Criterion
  /** nấc đã lưu 0–4, null = chưa chấm */
  cur: number | null
  onPick: (i: number | null) => void
}) {
  /** nấc đang kéo (chưa lưu) */
  const [drag, setDrag] = useState<number | null>(null)
  const shown = drag ?? cur
  /** nấc vừa gửi lưu — "change" và pointerup có thể cùng bắn, không ghi hai lần */
  const sent = useRef<number | null>(null)
  useEffect(() => {
    sent.current = null
  }, [cur])
  const commit = (i: number) => {
    setDrag(null)
    if (i === cur || i === sent.current) return
    sent.current = i
    onPick(i)
  }
  // sự kiện "change" gốc của range chỉ bắn khi thả tay (React onChange = mỗi bước kéo) — chắc chắn lưu cả khi chạm
  // trên điện thoại mà pointerup bị trình duyệt nuốt
  const input = useRef<HTMLInputElement>(null)
  const commitRef = useRef(commit)
  commitRef.current = commit
  useEffect(() => {
    const el = input.current
    if (!el) return
    const onDone = () => commitRef.current(Number(el.value))
    el.addEventListener('change', onDone)
    return () => el.removeEventListener('change', onDone)
  }, [])
  return (
    <div
      className={`fh-slide${shown === null ? ' is-empty' : ''}`}
      style={{ '--pos': (shown ?? 0) / 4 } as CSSProperties}
    >
      <div className="fh-slide-track">
        <i className="fh-slide-fill" aria-hidden />
        {c.choices.map((t, i) => (
          <i key={t} className={`fh-slide-stop${shown !== null && i <= shown ? ' on' : ''}`} aria-hidden />
        ))}
        <input
          ref={input}
          type="range"
          min={0}
          max={4}
          step={1}
          value={shown ?? 2}
          aria-label={c.label}
          aria-valuetext={shown === null ? 'chưa chấm' : c.choices[shown]}
          onChange={(e) => setDrag(Number(e.target.value))}
          // chưa chấm mà chạm đúng nấc giữa (giá trị sẵn 2) → không có "change" → lưu ở đây
          onPointerUp={(e) => cur === null && commit(Number(e.currentTarget.value))}
          onBlur={() => drag !== null && commit(drag)}
        />
      </div>
      <div className="fh-slide-labels">
        {c.choices.map((t, i) => (
          <button
            key={t}
            type="button"
            tabIndex={-1}
            aria-hidden
            className={shown === i ? 'on' : undefined}
            style={{ '--i': i / 4 } as CSSProperties}
            onClick={() => commit(i)}
          >
            {t}
          </button>
        ))}
      </div>
      {cur !== null && (
        <button
          type="button"
          className="fh-slide-clear"
          aria-label={`Bỏ chấm ${c.label}`}
          title="Bỏ chấm"
          onClick={() => {
            setDrag(null)
            onPick(null)
          }}
        >
          <CloseOutlined />
        </button>
      )}
    </div>
  )
}

export default function DayRating({
  value,
  onChange,
  compact = false,
  result = true,
}: {
  value: Partial<JournalEntry> | undefined
  onChange: (patch: Partial<Record<CriterionKey, number | undefined>>) => void
  /** Hôm nay: 2 cột trên máy tính */
  compact?: boolean
  /** false = không vẽ dòng kết quả (nơi dùng tự đặt `DayResult`) */
  result?: boolean
}) {
  return (
    <div className={`fh-rate${compact ? ' is-compact' : ''}`}>
      <div className="fh-rate-rows">
        {CRITERIA.map((c) => (
          <div key={c.key} className="fh-rate-row">
            <b className="fh-rate-label">{c.label}</b>
            <RateSlider
              c={c}
              cur={choiceIndex(c, value?.[c.key])}
              onPick={(i) => onChange({ [c.key]: i === null ? undefined : choiceValue(c, i) })}
            />
          </div>
        ))}
      </div>
      {result && <DayResult value={value} />}
    </div>
  )
}

/**
 * Dòng "Điểm ngày 7,3/10 · Tốt · từ 3/4 tiêu chí". `inline` = bản gọn trên đầu thẻ Hôm nay (không viền trên, chữ nhỏ
 * hơn, chưa chấm thì chỉ một gợi ý ngắn).
 */
export function DayResult({
  value,
  inline = false,
}: {
  value: Partial<JournalEntry> | undefined
  inline?: boolean
}) {
  const score = dayScore(value)
  const n = ratedCount(value)
  return (
    <div className={`fh-rate-result${inline ? ' is-inline' : ''}`} aria-live="polite">
      {score === null ? (
        <span className="fh-muted fh-small">
          {inline ? 'Chấm vài giây cho hôm nay' : 'Chấm ít nhất một tiêu chí để có điểm ngày.'}
        </span>
      ) : (
        <>
          <span className="fh-rate-score">
            <b>{vn1(score)}</b>/10
          </span>
          <span className={`fh-level is-l${toLevel(score)}`}>{levelLabel(score)}</span>
          <span className="fh-muted fh-small">
            {n < 4 ? `từ ${n}/4 tiêu chí` : inline ? '4 tiêu chí' : 'trung bình 4 tiêu chí'}
            {!inline && ' · căng thẳng tính ngược'}
          </span>
        </>
      )}
    </div>
  )
}
