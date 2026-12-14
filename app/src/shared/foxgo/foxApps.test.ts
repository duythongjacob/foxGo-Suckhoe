// BẢN CHÉP từ shared/foxgo-apps — sửa ở gốc rồi chạy: node tools/sync-foxgo-shared.mjs · sha256:02f69dd05a415094864d5e50058484eee176ca97a10bfeec69f28097d7b6b6fd
/**
 * Test lõi nút chuyển ứng dụng FoxGo (FD-017, PRD-002): nhận môi trường, tính link, lọc danh sách, mở tab.
 */
import { describe, expect, it, vi } from 'vitest'
import {
  FOXGO_APPS,
  appHref,
  claimWindowName,
  appsFor,
  detectMode,
  findApp,
  matchApp,
  openApp,
  shouldIntercept,
  switcherApps,
  validateApps,
  windowName,
  type FoxGoApp,
  type WinLike,
} from './foxApps'

const app = (code: string) => {
  const a = findApp(code)
  if (!a) throw new Error(`thiếu app ${code}`)
  return a
}

describe('validateApps — chặn lỗi hay gặp khi thêm / sửa app', () => {
  it('danh sách hiện tại hợp lệ', () => {
    expect(validateApps(FOXGO_APPS)).toEqual([])
  })
  it('báo trùng mã, trùng cổng, sai màu, thiếu tên, Manager không đứng đầu', () => {
    const ok = app('FF')
    const errs = validateApps([
      { ...ok },
      { ...ok, name: '', ports: { dev: 5173, test: 5199 } },
      { ...ok, code: 'fx', accent: 'teal', accentDark: '#12345' },
    ])
    expect(errs).toEqual([
      'App đầu tiên phải là FoxGo Manager (FD)',
      'Mã FF bị trùng',
      'FF: thiếu tên',
      'Cổng 5173 bị trùng (FF, FF)',
      'Mã "fx" phải là 2 chữ in hoa (VD FH)',
      'fx: màu accent "teal" phải dạng #rrggbb',
      'fx: màu accentDark "#12345" phải dạng #rrggbb',
      'Cổng 5173 bị trùng (FF, fx)',
      'Cổng 5174 bị trùng (FF, fx)',
    ])
  })
})

describe('detectMode', () => {
  const fm = app('FM')
  it('cổng test của chính app → test', () => {
    expect(detectMode({ hostname: 'localhost', port: '5186' }, fm)).toBe('test')
    expect(detectMode({ hostname: '127.0.0.1', port: '5186' }, fm)).toBe('test')
  })
  it('localhost cổng dev hoặc cổng lạ → dev', () => {
    expect(detectMode({ hostname: 'localhost', port: '5185' }, fm)).toBe('dev')
    expect(detectMode({ hostname: 'localhost', port: '5187' }, fm)).toBe('dev')
    expect(detectMode({ hostname: '[::1]', port: '5185' }, fm)).toBe('dev')
  })
  it('tên miền thật → web', () => {
    expect(detectMode({ hostname: 'foxgo-mind.web.app', port: '' }, fm)).toBe('web')
  })
})

describe('appHref', () => {
  it('web / test / dev', () => {
    expect(appHref(app('FF'), 'web')).toBe('https://foxgo-finance.web.app')
    expect(appHref(app('FF'), 'test')).toBe('http://localhost:5174')
    expect(appHref(app('FD'), 'dev')).toBe('http://localhost:5170')
  })
  it('app chưa có (planned) → null ở mọi môi trường', () => {
    expect(appHref(app('FH'), 'web')).toBeNull()
    expect(appHref(app('FH'), 'dev')).toBeNull()
  })
})

describe('switcherApps', () => {
  it('Manager đầu tiên, ẩn app planned, đánh dấu app đang mở', () => {
    const list = switcherApps(FOXGO_APPS, 'FW', 'test')
    // đọc theo danh sách (không ghi cứng) — bật app mới không làm vỡ test
    const shown = FOXGO_APPS.filter((a) => a.status !== 'planned').map((a) => a.code)
    expect(list.map((a) => a.code)).toEqual(shown)
    expect(list[0]?.code).toBe('FD')
    expect(list.filter((a) => a.current).map((a) => a.code)).toEqual(['FW'])
    expect(list.find((a) => a.code === 'FM')?.href).toBe('http://localhost:5186')
  })

  it('ví dụ bật Fox.SứcKhỏe (planned → building): hiện ở bản dev / test; bản web chỉ hiện khi có url', () => {
    const on = (patch: Partial<FoxGoApp>) => FOXGO_APPS.map((a) => (a.code === 'FH' ? { ...a, ...patch } : a))
    const dev = switcherApps(on({ status: 'building' }), 'FM', 'dev')
    expect(dev.find((a) => a.code === 'FH')?.href).toBe('http://localhost:5177')
    expect(switcherApps(on({ status: 'building' }), 'FM', 'web').some((a) => a.code === 'FH')).toBe(false)
    const web = switcherApps(on({ status: 'live', url: 'https://foxgo-health.web.app' }), 'FM', 'web')
    expect(web.find((a) => a.code === 'FH')?.href).toBe('https://foxgo-health.web.app')
    expect(validateApps(on({ status: 'live', url: 'https://foxgo-health.web.app' }))).toEqual([])
  })
})

describe('appsFor', () => {
  it('tự nhận môi trường từ địa chỉ trang của app đang chạy', () => {
    const list = appsFor('FM', { hostname: 'localhost', port: '5186' })
    expect(list.find((a) => a.code === 'FF')?.href).toBe('http://localhost:5174')
    expect(list.find((a) => a.current)?.code).toBe('FM')
    expect(appsFor('FM', { hostname: 'foxgo-mind.web.app', port: '' })[0]?.href).toBe('https://foxgo.web.app')
  })
  it('mã lạ → coi như web, không đánh dấu app nào', () => {
    const list = appsFor('XX', { hostname: 'localhost', port: '5186' })
    expect(list.some((a) => a.current)).toBe(false)
    expect(list[0]?.href).toBe('https://foxgo.web.app')
  })
})

describe('matchApp', () => {
  const ff = app('FF')
  it('không dấu, không phân biệt hoa thường, tìm cả mô tả / từ khóa', () => {
    expect(matchApp(ff, 'tai chinh')).toBe(true)
    expect(matchApp(ff, 'TÀI')).toBe(true)
    expect(matchApp(ff, 'thu chi')).toBe(true)
    expect(matchApp(ff, 'suc khoe')).toBe(false)
  })
})

describe('shouldIntercept', () => {
  const base = { button: 0, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false }
  it('bấm trái thường → tự xử lý', () => expect(shouldIntercept(base)).toBe(true))
  it('phím bổ trợ / chuột giữa → để trình duyệt', () => {
    for (const k of ['ctrlKey', 'metaKey', 'shiftKey', 'altKey'] as const)
      expect(shouldIntercept({ ...base, [k]: true })).toBe(false)
    expect(shouldIntercept({ ...base, button: 1 })).toBe(false)
  })
})

describe('openApp', () => {
  const href = 'https://foxgo-finance.web.app'
  const fakeTab = (loc: { href: string }) => ({
    focus: vi.fn(),
    location: Object.assign(loc, { assign: vi.fn() }),
    open: vi.fn(),
  })

  it('tab trống (mới mở hoặc tab cũ đã đóng) → gán địa chỉ rồi focus', () => {
    const tab = fakeTab({ href: 'about:blank' })
    const win: WinLike = { open: vi.fn(() => tab), focus: vi.fn(), location: { href: '', assign: vi.fn() } }
    openApp(href, 'FF', win)
    expect(win.open).toHaveBeenCalledTimes(1)
    expect(win.open).toHaveBeenCalledWith('', windowName('FF'))
    expect(windowName('FF')).toBe('foxgo-FF')
    expect(tab.location.href).toBe(href)
    expect(tab.focus).toHaveBeenCalled()
  })

  it('tab cũ của app kia (khác trang, đọc location ném lỗi) → chỉ focus, không tải lại', () => {
    let assigned = false
    const loc = {
      get href(): string {
        throw new DOMException('cross-origin', 'SecurityError')
      },
      set href(_v: string) {
        assigned = true
      },
    }
    const tab = fakeTab(loc)
    const win: WinLike = { open: vi.fn(() => tab), focus: vi.fn(), location: { href: '', assign: vi.fn() } }
    openApp(href, 'FF', win)
    expect(assigned).toBe(false)
    expect(tab.focus).toHaveBeenCalled()
  })

  it('trình duyệt chặn cửa sổ (open trả null) → mở ngay ở tab hiện tại, không im lặng', () => {
    const assign = vi.fn()
    const win: WinLike = { open: vi.fn(() => null), focus: vi.fn(), location: { href: '', assign } }
    openApp(href, 'FF', win)
    expect(win.open).toHaveBeenCalledTimes(1)
    expect(assign).toHaveBeenCalledWith(href)
  })
})

describe('claimWindowName', () => {
  it('tab chưa có tên (mở bằng dấu trang) → đặt tên của app để lần sau quay về đúng tab này', () => {
    const w = { name: '' }
    claimWindowName(w, 'FW')
    expect(w.name).toBe('foxgo-FW')
  })
  it('tab đã có tên → giữ nguyên', () => {
    const w = { name: 'khac' }
    claimWindowName(w, 'FW')
    expect(w.name).toBe('khac')
  })
})
