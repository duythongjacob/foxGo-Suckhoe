/**
 * Hình người chính diện chia vùng cho bài giảm stress (PRD-002 mục 3.3): thả lỏng cơ (nhóm cơ đang siết sáng đậm,
 * khi thả dịu xuống) và quét cơ thể (vùng đang chú ý phát sáng nhẹ). Khối tròn đơn giản, cùng tinh thần nét mảnh của
 * hình Vận động; tự vẽ, không ảnh ngoài. Màu đọc biến CSS (--app-accent) → theo sáng / tối và màu nhấn Cài đặt.
 * Giảm chuyển động: chỉ đổi màu, không co giãn. Tài liệu: docs/features/giam-stress.md.
 */
import type { ReactNode } from 'react'
import type { Region } from '@/lib/relax'

/** Hình từng vùng (viewBox 0 0 120 240). Hai bên trái / phải dùng chung một vùng. */
const SHAPES: Record<Region, ReactNode> = {
  head: <circle cx="60" cy="24" r="16" />,
  face: <ellipse cx="60" cy="28" rx="9.5" ry="9" />,
  neck: <rect x="54" y="40" width="12" height="11" rx="4" />,
  shoulders: <path d="M33 62 C 34 54, 44 51, 54 51 H 66 C 76 51, 86 54, 87 62 Z" />,
  chest: <rect x="38" y="62" width="44" height="30" rx="9" />,
  belly: <rect x="40" y="93" width="40" height="27" rx="8" />,
  hips: <rect x="38" y="121" width="44" height="20" rx="9" />,
  arms: (
    <>
      <rect x="22" y="62" width="13" height="62" rx="6.5" transform="rotate(6 28 62)" />
      <rect x="85" y="62" width="13" height="62" rx="6.5" transform="rotate(-6 92 62)" />
    </>
  ),
  hands: (
    <>
      <circle cx="23" cy="132" r="7" />
      <circle cx="97" cy="132" r="7" />
    </>
  ),
  thighs: (
    <>
      <rect x="41" y="142" width="17" height="46" rx="8" />
      <rect x="62" y="142" width="17" height="46" rx="8" />
    </>
  ),
  calves: (
    <>
      <rect x="43" y="190" width="13" height="36" rx="6.5" />
      <rect x="64" y="190" width="13" height="36" rx="6.5" />
    </>
  ),
  feet: (
    <>
      <ellipse cx="47" cy="232" rx="10" ry="4.5" />
      <ellipse cx="73" cy="232" rx="10" ry="4.5" />
    </>
  ),
}

/** Thứ tự vẽ: mặt sau đầu để vùng mặt nằm trên vùng đầu */
const ORDER: Region[] = [
  'arms',
  'hands',
  'head',
  'face',
  'neck',
  'shoulders',
  'chest',
  'belly',
  'hips',
  'thighs',
  'calves',
  'feet',
]

export default function BodyMap({
  active,
  tense = false,
  label,
}: {
  /** Vùng đang tập / đang chú ý */
  active: readonly Region[]
  /** Đang siết (thả lỏng cơ) → đậm + co nhẹ */
  tense?: boolean
  /** Chữ cho trình đọc màn hình */
  label: string
}) {
  const on = new Set(active)
  return (
    <svg className={`fh-body${tense ? ' is-tense' : ''}`} viewBox="0 0 120 240" role="img" aria-label={label}>
      {ORDER.map((r) => (
        <g key={r} className={`r r-${r}${on.has(r) ? ' is-on' : ''}`}>
          {SHAPES[r]}
        </g>
      ))}
    </svg>
  )
}
