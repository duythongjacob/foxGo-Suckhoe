/**
 * Hình động một động tác Vận động (PRD-001 mục 5): hình người nét mảnh vẽ SVG nội tuyến từ dữ liệu tư thế
 * (lib/moves.ts placeMove), chuyển A ↔ B bằng SMIL <animate> — dừng ở mỗi tư thế 20%, chuyển êm. Tay / chân gần màu
 * mực, phía xa xám nhạt, nhóm cơ đang làm việc màu nhấn (biến CSS → tự theo sáng / tối và màu nhấn Cài đặt).
 * `still` (giảm chuyển động / tạm dừng) → đứng yên ở tư thế B (tư thế "đang làm"). Không ảnh ngoài, không mạng.
 * Tài liệu: docs/features/van-dong.md.
 */
import { memo, useMemo } from 'react'
import { useSettings } from '@/app/settingsStore'
import { placeMove, type Move, type Pt } from '@/lib/moves'

const pts = (p: Pt[]) => p.map(([x, y]) => `${x},${y}`).join(' ')

/** Thuộc tính SMIL dùng chung: A (giữ) → B (giữ) → A */
function timing(dur: number) {
  return {
    dur: `${dur}s`,
    repeatCount: 'indefinite',
    calcMode: 'spline',
    keyTimes: '0;0.2;0.5;0.7;1',
    keySplines: '0 0 1 1;.45 0 .55 1;0 0 1 1;.45 0 .55 1',
  } as const
}

function Line({
  a,
  b,
  still,
  dur,
  className,
}: {
  a: Pt[]
  b: Pt[]
  still: boolean
  dur: number
  className: string
}) {
  const pa = pts(a)
  const pb = pts(b)
  return (
    <polyline points={still ? pb : pa} className={className}>
      {!still && pa !== pb && <animate attributeName="points" values={`${pa};${pa};${pb};${pb};${pa}`} {...timing(dur)} />}
    </polyline>
  )
}

function MoveFigure({ move, still, size }: { move: Move; still?: boolean; size?: 'sm' }) {
  const { reducedMotion } = useSettings()
  const p = useMemo(() => placeMove(move), [move])
  const s = still || reducedMotion
  const d = move.dur
  const L = (key: keyof typeof p.a, cls: string) => (
    <Line a={p.a[key] as Pt[]} b={p.b[key] as Pt[]} still={s} dur={d} className={cls} />
  )
  const [ha, hb] = [p.a.head, p.b.head]
  return (
    <svg
      className={`fh-fig${size ? ` is-${size}` : ''}`}
      viewBox={p.viewBox.join(' ')}
      role="img"
      aria-label={`Hình động: ${move.name}`}
    >
      <line x1={p.viewBox[0] + 4} x2={p.viewBox[0] + p.viewBox[2] - 4} y1={p.floor} y2={p.floor} className="floor" />
      {p.wall && (
        <line x1={p.wall.x} x2={p.wall.x} y1={p.wall.top} y2={p.floor} className="floor" />
      )}
      {p.guide && <line x1={p.guide[0][0]} y1={p.guide[0][1]} x2={p.guide[1][0]} y2={p.guide[1][1]} className="guide" />}
      {L('farLeg', 'far')}
      {L('farArm', 'far')}
      {p.a.accent.map((x, i) =>
        x.far ? <Line key={`f${i}`} a={x.pts} b={p.b.accent[i].pts} still={s} dur={d} className="acc far-acc" /> : null,
      )}
      {L('torso', 'near')}
      {L('neck', 'near')}
      {L('nearLeg', 'near')}
      {L('nearArm', 'near')}
      {p.a.accent.map((x, i) =>
        x.far ? null : <Line key={`n${i}`} a={x.pts} b={p.b.accent[i].pts} still={s} dur={d} className="acc" />,
      )}
      <circle cx={s ? hb[0] : ha[0]} cy={s ? hb[1] : ha[1]} r={7} className="head">
        {!s && ha[0] !== hb[0] && (
          <animate attributeName="cx" values={`${ha[0]};${ha[0]};${hb[0]};${hb[0]};${ha[0]}`} {...timing(d)} />
        )}
        {!s && ha[1] !== hb[1] && (
          <animate attributeName="cy" values={`${ha[1]};${ha[1]};${hb[1]};${hb[1]};${ha[1]}`} {...timing(d)} />
        )}
      </circle>
    </svg>
  )
}

export default memo(MoveFigure)
