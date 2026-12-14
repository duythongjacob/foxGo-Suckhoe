import { describe, expect, it } from 'vitest'
import { journalHits, matchesAll, normalize, PER_GROUP, search, snippet, staticIndex } from './search'
import type { IsoDate, JournalEntry } from './types'

const idx = staticIndex()
const J = new Map<IsoDate, JournalEntry>([
  ['2026-12-10', { date: '2026-12-10', note: 'Đau lưng nhẹ sau khi ngồi lâu', updatedAt: 0 }],
  ['2026-12-12', { date: '2026-12-12', note: 'Ngủ ngon, đi bộ buổi tối', updatedAt: 0 }],
  ['2026-12-13', { date: '2026-12-13', waterCups: 6, updatedAt: 0 }],
])

describe('so khớp không dấu', () => {
  it('bỏ dấu, đ → d, mọi từ phải khớp', () => {
    expect(normalize('  Thở   HỘP đều ')).toBe('tho hop deu')
    expect(matchesAll('Thở hộp 4-4-4-4', 'tho hop')).toBe(true)
    expect(matchesAll('Thở hộp', 'tho bung')).toBe(false)
    expect(matchesAll('Đau lưng', 'dau')).toBe(true)
    expect(matchesAll('bất kỳ', '')).toBe(true)
  })
})

describe('chỉ mục', () => {
  it('có đủ nhóm, khóa không trùng, đích hợp lệ', () => {
    const keys = idx.map((i) => i.key)
    expect(new Set(keys).size).toBe(keys.length)
    for (const g of ['Làm ngay', 'Trang', 'Kegel', 'Thở & thiền', 'Thả lỏng', 'Động tác', 'Buổi tập'])
      expect(idx.some((i) => i.group === g)).toBe(true)
    for (const i of idx) if ('hash' in i.to) expect(i.to.hash.startsWith('#/')).toBe(true)
  })

  it('chưa gõ → Làm ngay + Trang', () => {
    const r = search(idx, J, '')
    expect(r.every((i) => i.group === 'Làm ngay' || i.group === 'Trang')).toBe(true)
    expect(r.some((i) => i.key === 'a-calm')).toBe(true)
  })

  it('gõ "nuoc" → Uống 1 ly nước đứng đầu; "binh tinh" → hành động Bình tĩnh', () => {
    expect(search(idx, J, 'nuoc')[0].key).toBe('a-water')
    expect(search(idx, J, 'binh tinh')[0].to).toEqual({ action: 'calm' })
  })

  it('tìm được động tác, buổi tập, bài Kegel, thả lỏng — mở thẳng bài', () => {
    const plank = search(idx, J, 'plank')
    expect(plank.some((i) => i.group === 'Động tác' && 'hash' in i.to && i.to.hash.includes('?dong='))).toBe(
      true,
    )
    expect(search(idx, J, 'kegel').filter((i) => i.group === 'Kegel').length).toBeGreaterThan(0)
    expect(search(idx, J, 'quet co the').some((i) => i.group === 'Thả lỏng')).toBe(true)
    expect(search(idx, J, 'gian co').length).toBeGreaterThan(0)
  })

  it('mỗi nhóm tối đa PER_GROUP, theo thứ tự nhóm', () => {
    const r = search(idx, J, 'a')
    const count = new Map<string, number>()
    r.forEach((i) => count.set(i.group, (count.get(i.group) ?? 0) + 1))
    for (const n of count.values()) expect(n).toBeLessThanOrEqual(PER_GROUP)
  })
})

describe('ghi chú Nhật ký', () => {
  it('khớp chữ ghi chú, mới nhất trước, có đoạn trích + link ngày', () => {
    const r = journalHits(J, 'di bo')
    expect(r.map((i) => i.key)).toEqual(['j-2026-12-12'])
    expect(r[0].to).toEqual({ hash: '#/nhat-ky?ngay=2026-12-12' })
    expect(r[0].label).toBe('12/12/2026')
    expect(journalHits(J, '')).toEqual([])
    expect(search(idx, J, 'lung').some((i) => i.key === 'j-2026-12-10')).toBe(true)
  })

  it('đoạn trích ngắn quanh từ khớp', () => {
    const long = 'a '.repeat(60) + 'đau đầu buổi chiều ' + 'b '.repeat(60)
    const s = snippet(long, 'dau dau')
    expect(s.length).toBeLessThanOrEqual(72)
    expect(s).toContain('đau đầu')
    expect(s.startsWith('…')).toBe(true)
  })
})
