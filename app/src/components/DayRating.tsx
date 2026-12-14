/**
 * Bộ chấm "Hôm nay thế nào?" (PRD-005): 4 tiêu chí (Tâm trạng · Năng lượng · Giấc ngủ · Căng thẳng), mỗi tiêu chí 5 lựa
 * chọn bằng chữ xếp tệ → tốt (VD "Rất buồn · Buồn · Bình thường · Vui · Tuyệt") — anh chốt 14/12/2026 "dạng text, người
 * dùng nhấn vào rồi quy đổi thành điểm, đơn giản hiệu quả" (thay 10 nút số / đường chấm). Bấm → lưu điểm 1–10 quy đổi
 * (`choiceValue`, lib/dayRating.ts); bấm lại lựa chọn đang chọn = bỏ chấm. Dòng kết quả "7,5/10 · Tốt" (`DayResult`).
 * Dùng ở Hôm nay (lưu ngay mỗi chạm, `DayResult` đặt trên đầu thẻ) và Nhật ký (lưu cùng nút Lưu). Mỗi hàng là
 * radiogroup, nút có aria-label kèm điểm. Tài liệu: docs/features/danh-gia-ngay.md.
 */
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
  type CriterionKey,
} from '@/lib/dayRating'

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
          const cur = choiceIndex(c, value?.[c.key])
          return (
            <div key={c.key} className="fh-rate-row">
              <b className="fh-rate-label">{c.label}</b>
              <div className="fh-rate-choices" role="radiogroup" aria-label={c.label}>
                {c.choices.map((t, i) => (
                  <button
                    key={t}
                    type="button"
                    role="radio"
                    aria-checked={cur === i}
                    aria-label={`${c.label}: ${t} (${(i + 1) * 2}/10)`}
                    className={`fh-rate-c${cur === i ? ' is-on' : ''}`}
                    onClick={() => onChange({ [c.key]: cur === i ? undefined : choiceValue(c, i) })}
                  >
                    {t}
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
