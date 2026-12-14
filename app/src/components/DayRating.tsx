/**
 * Bộ chấm "Hôm nay thế nào?" (PRD-005): 4 tiêu chí × thang 1–10 (Tâm trạng · Năng lượng · Giấc ngủ · Căng thẳng — thang
 * đảo) + dòng kết quả "Điểm ngày 7,3/10 · Tốt" (quy đổi 5 mức, lib/dayRating.ts). Bấm lại số đang chọn = bỏ chấm.
 * Dùng ở Hôm nay (lưu ngay mỗi chạm, dòng kết quả `DayResult` đặt trên đầu thẻ) và Nhật ký (lưu cùng nút Lưu). Mỗi hàng là radiogroup, phím mũi tên đi qua số
 * (trình duyệt tự xử lý Tab; nút số có aria-label đầy đủ). Tài liệu: docs/features/danh-gia-ngay.md.
 */
import type { JournalEntry } from '@/lib/types'
import { CRITERIA, dayScore, levelLabel, ratedCount, toLevel, vn1, type CriterionKey } from '@/lib/dayRating'

const SCALE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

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
        {CRITERIA.map((c) => {
          const cur = value?.[c.key]
          return (
            <div key={c.key} className="fh-rate-row">
              <div className="fh-rate-head">
                <b>{c.label}</b>
                <span className="fh-muted fh-small">
                  1 {c.ends[0]} · 10 {c.ends[1]}
                </span>
              </div>
              <div
                className="fh-rate-scale"
                role="radiogroup"
                aria-label={`${c.label}, 1 ${c.ends[0]} đến 10 ${c.ends[1]}`}
              >
                {SCALE.map((v) => (
                  <button
                    key={v}
                    type="button"
                    role="radio"
                    aria-checked={cur === v}
                    aria-label={`${c.label} ${v}/10`}
                    className={`fh-rate-n${cur === v ? ' is-on' : ''}${typeof cur === 'number' && v < cur ? ' is-fill' : ''}`}
                    onClick={() => onChange({ [c.key]: cur === v ? undefined : v })}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          )
        })}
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
