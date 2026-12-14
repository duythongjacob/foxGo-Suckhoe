/**
 * Tìm kiếm toàn cục Ctrl+K (PRD-007, chép cách làm FoxGo Work FW-038 `lib/text.ts` + `CommandPalette`) — hàm thuần, có test:
 *  - So KHÔNG DẤU, mọi từ gõ phải khớp (`matchesAll`): "tho hop" thấy "Thở hộp".
 *  - Chỉ mục tĩnh: Làm ngay (Bình tĩnh, Nghỉ mắt, Uống 1 ly, Bắt đầu tập trung) · Trang · Kegel · Thở & thiền · Thả lỏng
 *    · Động tác · Buổi tập. Mỗi mục có đích = hash (mở thẳng bài, VD `#/kegel?bai=mid`) hoặc mã hành động.
 *  - Ghi chú Nhật ký (90 ngày đang nghe) tìm theo chữ ghi chú → `#/nhat-ky?ngay=…`. Chỉ đọc trong máy, không gửi đi.
 * Giao diện: app/SearchPalette.tsx. Tài liệu: docs/features/tim-kiem.md.
 */
import { BREATHS, KEGEL } from './exercises'
import { doseLabel, GROUPS, MOVES } from './moves'
import { RELAX_NAMES } from './relax'
import { NAV } from './route'
import { ROUTINES } from './routines'
import type { IsoDate, JournalEntry } from './types'

/** Bỏ dấu, đ → d, chữ thường, gộp khoảng trắng */
export function normalize(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

/** Mọi từ trong `query` đều có trong `hay` (so không dấu). Query rỗng → true. */
export function matchesAll(hay: string, query: string): boolean {
  const h = normalize(hay)
  return normalize(query)
    .split(' ')
    .filter(Boolean)
    .every((w) => h.includes(w))
}

export type SearchAction = 'calm' | 'eyes' | 'eyesLong' | 'water' | 'focus'

export type SearchGroup =
  'Làm ngay' | 'Trang' | 'Kegel' | 'Thở & thiền' | 'Thả lỏng' | 'Động tác' | 'Buổi tập' | 'Nhật ký'

export interface SearchItem {
  key: string
  group: SearchGroup
  label: string
  /** Chữ mờ bên phải */
  sub?: string
  /** Chữ để so (tên + mô tả + từ đồng nghĩa) */
  hay: string
  /** Hash để mở, hoặc hành động */
  to: { hash: string } | { action: SearchAction }
}

/** Thứ tự nhóm trong kết quả */
export const GROUP_ORDER: SearchGroup[] = [
  'Làm ngay',
  'Trang',
  'Kegel',
  'Thở & thiền',
  'Thả lỏng',
  'Động tác',
  'Buổi tập',
  'Nhật ký',
]

/** Số kết quả tối đa mỗi nhóm khi gõ */
export const PER_GROUP = 5

const PAGE_PATH: Record<string, string> = {
  home: '#/',
  kegel: '#/kegel',
  breath: '#/tho',
  move: '#/van-dong',
  focus: '#/tap-trung',
  journal: '#/nhat-ky',
  report: '#/danh-gia',
}
/** Từ đồng nghĩa hay gõ cho từng trang */
const PAGE_WORDS: Record<string, string> = {
  home: 'trang chu muc tieu chuoi ngay',
  kegel: 'san chau co sàn chậu pelvic',
  breath: 'tho thien meditation thu gian',
  move: 'the duc tap bung gian co workout',
  focus: 'pomodoro tap trung lam viec',
  journal: 'nhat ky giac ngu nuoc can nang tam trang',
  report: 'danh gia bao cao thong ke diem xu huong',
}

/** Chỉ mục tĩnh — dựng một lần */
export function staticIndex(): SearchItem[] {
  const out: SearchItem[] = [
    {
      key: 'a-calm',
      group: 'Làm ngay',
      label: 'Bình tĩnh 2 phút',
      sub: 'Thở hộp · phím B',
      hay: 'binh tinh cang thang stress tho hop lo au',
      to: { action: 'calm' },
    },
    {
      key: 'a-eyes',
      group: 'Làm ngay',
      label: 'Nghỉ mắt 30 giây',
      sub: '20-20-20',
      hay: 'nghi mat 20-20-20 moi mat nhin xa chop mat',
      to: { action: 'eyes' },
    },
    {
      key: 'a-eyes2',
      group: 'Làm ngay',
      label: 'Nghỉ mắt 2 phút',
      sub: 'Nhìn xa, chớp, nhắm, đảo mắt',
      hay: 'nghi mat dao mat nham mat',
      to: { action: 'eyesLong' },
    },
    {
      key: 'a-water',
      group: 'Làm ngay',
      label: 'Uống 1 ly nước',
      sub: 'Ghi vào Nhật ký hôm nay',
      hay: 'uong nuoc ly nuoc water',
      to: { action: 'water' },
    },
    {
      key: 'a-focus',
      group: 'Làm ngay',
      label: 'Bắt đầu tập trung',
      sub: 'Pomodoro',
      hay: 'bat dau tap trung pomodoro',
      to: { action: 'focus' },
    },
    {
      key: 'a-rate',
      group: 'Làm ngay',
      label: 'Chấm hôm nay thế nào',
      sub: '4 tiêu chí 1–10',
      hay: 'cham diem danh gia hom nay tam trang nang luong',
      to: { hash: '#/' },
    },
  ]
  for (const n of NAV)
    out.push({
      key: `p-${n.name}`,
      group: 'Trang',
      label: n.label,
      hay: `${n.label} ${PAGE_WORDS[n.name] ?? ''}`,
      to: { hash: PAGE_PATH[n.name] },
    })
  out.push({
    key: 'p-history',
    group: 'Trang',
    label: 'Lịch sử tập',
    hay: 'lich su tap phien da tap',
    to: { hash: '#/lich-su' },
  })

  for (const k of KEGEL)
    out.push({
      key: `k-${k.id}`,
      group: 'Kegel',
      label: k.name,
      sub: k.desc,
      hay: `kegel ${k.name} ${k.desc}`,
      to: { hash: `#/kegel?bai=${k.id}` },
    })
  for (const b of BREATHS)
    out.push({
      key: `b-${b.id}`,
      group: 'Thở & thiền',
      label: b.name,
      sub: b.desc,
      hay: `tho ${b.name} ${b.desc}`,
      to: { hash: `#/tho?bai=${b.id}` },
    })
  out.push({
    key: 'b-timer',
    group: 'Thở & thiền',
    label: 'Thiền hẹn giờ',
    sub: '5 – 20 phút, chuông nhắc',
    hay: 'thien hen gio meditation chuong',
    to: { hash: '#/tho?che-do=thien' },
  })
  for (const [id, name] of Object.entries(RELAX_NAMES))
    if (id !== 'calm')
      out.push({
        key: `r-${id}`,
        group: 'Thả lỏng',
        label: name,
        sub: 'Meditation › Thả lỏng',
        hay: `tha long ${name} ${id === 'ground' ? 'lo au bon chon giac quan' : 'co the ngu'}`,
        to: { hash: `#/tho?bai=${id}` },
      })
  for (const m of MOVES)
    out.push({
      key: `m-${m.id}`,
      group: 'Động tác',
      label: m.name,
      sub: `${GROUPS[m.group]} · ${doseLabel(m)}`,
      hay: `${m.name} ${GROUPS[m.group]} ${m.how.join(' ')}`,
      to: { hash: `#/van-dong?dong=${m.id}` },
    })
  for (const r of ROUTINES)
    out.push({
      key: `t-${r.id}`,
      group: 'Buổi tập',
      label: r.name,
      sub: r.desc,
      hay: `buoi tap ${r.name} ${r.desc}`,
      to: { hash: `#/van-dong?buoi=${r.id}` },
    })
  return out
}

/** Đoạn ghi chú quanh từ khớp đầu tiên (≤ 70 ký tự) */
export function snippet(text: string, query: string, max = 70): string {
  const t = text.replace(/\s+/g, ' ').trim()
  const w = normalize(query).split(' ').filter(Boolean)[0]
  // normalize giữ nguyên độ dài với chữ Việt dựng sẵn (NFC) đã bỏ dấu → vị trí tương ứng xấp xỉ, đủ cho đoạn trích
  const at = w ? Math.max(0, normalize(t).indexOf(w)) : 0
  const start = Math.max(0, Math.min(at - 20, t.length - max))
  const s = t.slice(start, start + max)
  return `${start > 0 ? '…' : ''}${s}${start + max < t.length ? '…' : ''}`
}

/** Ghi chú Nhật ký khớp query, mới nhất trước */
export function journalHits(
  journal: Map<IsoDate, JournalEntry>,
  query: string,
  limit = PER_GROUP,
): SearchItem[] {
  if (!normalize(query)) return []
  return [...journal.values()]
    .filter((e) => e.note && matchesAll(e.note, query))
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, limit)
    .map((e) => ({
      key: `j-${e.date}`,
      group: 'Nhật ký' as const,
      label: `${e.date.slice(8, 10)}/${e.date.slice(5, 7)}/${e.date.slice(0, 4)}`,
      sub: snippet(e.note!, query),
      hay: e.note!,
      to: { hash: `#/nhat-ky?ngay=${e.date}` },
    }))
}

/**
 * Kết quả cho `query`: chưa gõ → Làm ngay + Trang; gõ → mọi nhóm khớp (tối đa PER_GROUP mỗi nhóm), theo GROUP_ORDER.
 * Trong nhóm: tên bắt đầu bằng từ gõ đứng trước.
 */
export function search(
  index: SearchItem[],
  journal: Map<IsoDate, JournalEntry>,
  query: string,
): SearchItem[] {
  const q = normalize(query)
  if (!q) return index.filter((i) => i.group === 'Làm ngay' || i.group === 'Trang')
  const hits = index.filter((i) => matchesAll(`${i.label} ${i.hay}`, q))
  const out: SearchItem[] = []
  for (const g of GROUP_ORDER) {
    const inG =
      g === 'Nhật ký'
        ? journalHits(journal, q)
        : hits
            .filter((i) => i.group === g)
            .sort(
              (a, b) => Number(normalize(b.label).startsWith(q)) - Number(normalize(a.label).startsWith(q)),
            )
            .slice(0, PER_GROUP)
    out.push(...inG)
  }
  return out
}
