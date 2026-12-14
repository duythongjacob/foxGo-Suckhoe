// BẢN CHÉP từ shared/foxgo-apps — sửa ở gốc rồi chạy: node tools/sync-foxgo-shared.mjs · sha256:94e3788fe9fb4b72066d649612131ca37ca6201262777926a31ffb2b07659697
/**
 * Danh sách app FoxGo + hàm thuần cho nút chuyển ứng dụng (FD-017, PRD-002 `docs/product/prd/002-thanh-chuyen-app.md`).
 * NGUỒN DUY NHẤT cho tên / link / cổng / màu của app trong code: sửa ở `shared/foxgo-apps/` rồi
 * `node tools/sync-foxgo-shared.mjs`. Bundle web là công khai → chỉ thông tin chung, KHÔNG số liệu cá nhân.
 * Màu = màu favicon (PRD-001 bảng 5.2), cổng = `docs/MA_APP.md`.
 */

export type AppStatus = 'live' | 'building' | 'planned'
/** Môi trường app đang chạy: bản web, `npm run dev`, `npm run dev:test` */
export type AppMode = 'web' | 'dev' | 'test'

export interface FoxGoApp {
  /** Mã 2 chữ (docs/MA_APP.md) */
  code: string
  name: string
  /** Mô tả rất ngắn dưới tên */
  tagline: string
  /** Màu chấm ở giao diện sáng / tối */
  accent: string
  accentDark: string
  status: AppStatus
  /** Bản web; chưa có → không hiện ở chế độ web */
  url?: string
  ports: { dev: number; test: number }
  /** Từ khóa tìm kiếm không dấu (Ctrl+K) */
  tags: string[]
}

/** App trong bảng chuyển: kèm link đã tính theo môi trường và cờ "đang mở" */
export interface SwitcherApp extends FoxGoApp {
  href: string
  current: boolean
}

/** Thứ tự = thứ tự hiển thị (Manager đầu tiên). Tên = tên ngắn, không tiền tố thương hiệu (anh chốt 19/11/2026) — dùng cho nút chuyển app và tiêu đề tab. */
export const FOXGO_APPS: FoxGoApp[] = [
  {
    code: 'FD',
    name: 'Manager',
    tagline: 'Trang tổng hợp',
    accent: '#f97316',
    accentDark: '#fb923c',
    status: 'live',
    url: 'https://foxgo.web.app',
    ports: { dev: 5170, test: 5171 },
    tags: ['trang chu', 'tong hop', 'manager'],
  },
  {
    code: 'FF',
    name: 'Tài chính',
    tagline: 'Thu chi · tiết kiệm',
    accent: '#0f766e',
    accentDark: '#2dd4bf',
    status: 'live',
    url: 'https://foxgo-finance.web.app',
    ports: { dev: 5173, test: 5174 },
    tags: ['thu chi', 'tien', 'ngan sach', 'luong', 'tiet kiem'],
  },
  {
    code: 'FW',
    name: 'Công việc',
    tagline: 'Việc · dự án',
    accent: '#2563eb',
    accentDark: '#60a5fa',
    status: 'building',
    url: 'https://foxgo-work.web.app',
    ports: { dev: 5175, test: 5176 },
    tags: ['todo', 'viec can lam', 'du an', 'pomodoro', 'work'],
  },
  {
    code: 'FM',
    name: 'Mind',
    tagline: 'Vấn đề · quyết định',
    accent: '#4f46e5',
    accentDark: '#818cf8',
    status: 'live',
    url: 'https://foxgo-mind.web.app',
    ports: { dev: 5185, test: 5186 },
    tags: ['tu duy', 'quyet dinh', 'van de', 'y tuong', 'brainstorm'],
  },
  {
    code: 'FU',
    name: 'Muse',
    tagline: 'Nghe podcast',
    accent: '#65a30d',
    accentDark: '#a3e635',
    status: 'building',
    url: 'https://foxgo-muse.web.app',
    ports: { dev: 5187, test: 5188 },
    tags: ['podcast', 'nghe', 'audio', 'radio', 'muse'],
  },
  {
    code: 'FH',
    name: 'Sức khỏe',
    tagline: 'Kegel · thở · vận động',
    accent: '#e11d48',
    accentDark: '#fb7185',
    status: 'building',
    url: 'https://foxgo-suckhoe.web.app',
    ports: { dev: 5177, test: 5178 },
    tags: ['suc khoe', 'kegel', 'tho', 'thien', 'the duc', 'co bung', 'gian co', 'nhat ky', 'ngu'],
  },
  {
    code: 'FL',
    name: 'Học tập',
    tagline: 'Khóa học · ôn tập',
    accent: '#7c3aed',
    accentDark: '#a78bfa',
    status: 'planned',
    ports: { dev: 5179, test: 5180 },
    tags: ['khoa hoc', 'sach', 'on tap', 'flashcard'],
  },
]

const HEX = /^#[0-9a-f]{6}$/i

/**
 * Kiểm danh sách app (chạy trong test của mọi app → `npm run check` báo ngay khi thêm / sửa app sai): Manager đứng đầu,
 * mã 2 chữ in hoa không trùng, có tên + mô tả ngắn, màu dạng #rrggbb, không hai app dùng chung một cổng (chạy song song
 * được — docs/MA_APP.md). Trả danh sách lỗi tiếng Việt, rỗng = hợp lệ.
 */
export function validateApps(apps: FoxGoApp[]): string[] {
  const errs: string[] = []
  if (apps[0]?.code !== 'FD') errs.push('App đầu tiên phải là FoxGo Manager (FD)')
  const codes = new Set<string>()
  const ports = new Map<number, string>()
  for (const a of apps) {
    if (!/^[A-Z]{2}$/.test(a.code)) errs.push(`Mã "${a.code}" phải là 2 chữ in hoa (VD FH)`)
    else if (codes.has(a.code)) errs.push(`Mã ${a.code} bị trùng`)
    codes.add(a.code)
    if (!a.name.trim()) errs.push(`${a.code}: thiếu tên`)
    if (!a.tagline.trim()) errs.push(`${a.code}: thiếu mô tả ngắn`)
    for (const k of ['accent', 'accentDark'] as const)
      if (!HEX.test(a[k])) errs.push(`${a.code}: màu ${k} "${a[k]}" phải dạng #rrggbb`)
    for (const p of [a.ports.dev, a.ports.test]) {
      const prev = ports.get(p)
      if (prev) errs.push(`Cổng ${p} bị trùng (${prev}, ${a.code})`)
      else ports.set(p, a.code)
    }
  }
  return errs
}

/** Tìm app theo mã */
export function findApp(code: string): FoxGoApp | undefined {
  return FOXGO_APPS.find((a) => a.code === code)
}

const LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/

/**
 * Môi trường của app đang chạy. Trên máy: đúng cổng test của chính app → `test`, còn lại (cổng dev, hoặc cổng lạ khi
 * Vite tự đổi vì cổng bận) → `dev` — vì sao mặc định dev: link sang bản dev an toàn hơn link nhầm sang web thật.
 */
export function detectMode(loc: { hostname: string; port: string }, self: FoxGoApp): AppMode {
  if (!LOCAL.test(loc.hostname)) return 'web'
  return loc.port === String(self.ports.test) ? 'test' : 'dev'
}

/** Link trang chủ app theo môi trường; app chưa có (planned) hoặc chưa có bản web → null */
export function appHref(app: FoxGoApp, mode: AppMode): string | null {
  if (app.status === 'planned') return null
  if (mode === 'web') return app.url ?? null
  return `http://localhost:${app.ports[mode]}`
}

/** Danh sách cho bảng chuyển: bỏ app không có link, giữ thứ tự, đánh dấu app đang mở. */
export function switcherApps(apps: FoxGoApp[], self: string, mode: AppMode): SwitcherApp[] {
  const out: SwitcherApp[] = []
  for (const a of apps) {
    const href = appHref(a, mode)
    if (href) out.push({ ...a, href, current: a.code === self })
  }
  return out
}

/**
 * Danh sách cho app `self` đang chạy ở `loc` (mặc định trang hiện tại). Mã lạ → coi như bản web (an toàn: không
 * đoán cổng). Không phải hook — tính lại mỗi lần gọi, rẻ.
 */
export function appsFor(
  self: string,
  loc: { hostname: string; port: string } = window.location,
): SwitcherApp[] {
  const me = findApp(self)
  return switcherApps(FOXGO_APPS, self, me ? detectMode(loc, me) : 'web')
}

const fold = (s: string) =>
  s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()

/** Mọi từ của chữ gõ (không dấu, không phân biệt hoa thường) có trong tên / mô tả / từ khóa / mã */
export function matchApp(app: FoxGoApp, query: string): boolean {
  const hay = fold(`${app.name} ${app.tagline} ${app.tags.join(' ')} ${app.code}`)
  return fold(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => hay.includes(w))
}

/** Tên cửa sổ riêng của từng app — để lần bấm sau quay về đúng tab đó */
export const windowName = (code: string): string => `foxgo-${code}`

/**
 * Tab của app chưa có tên (anh mở bằng dấu trang / gõ địa chỉ) → đặt tên `foxgo-<mã>`, để app khác bấm quay lại thì về
 * đúng tab đang làm thay vì mở thêm tab trùng. Tab đã có tên (do trang khác đặt) → giữ nguyên.
 */
export function claimWindowName(win: { name: string }, self: string): void {
  if (!win.name) win.name = windowName(self)
}

/** Bấm trái thường → tự mở; có phím bổ trợ / chuột giữa → để trình duyệt xử lý như link thường (tab mới…) */
export function shouldIntercept(e: {
  button: number
  ctrlKey: boolean
  metaKey: boolean
  shiftKey: boolean
  altKey: boolean
}): boolean {
  return e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey
}

/** Phần `window` mà `openApp` dùng (thay được trong test) */
export interface WinLike {
  open(url: string, target: string, features?: string): WinLike | null
  focus(): void
  location: { href: string; assign(url: string): void }
}

/**
 * Mở app ở tab riêng của nó. Vì sao: anh ghé sang rồi quay lại — giữ nguyên trang đang làm dở, không chồng thêm tab
 * (PRD-002 mục 5.2). `open('', tên)` trả tab đã có tên đó (hoặc tab trống mới):
 *  - tab trống → gán địa chỉ;
 *  - tab cũ của app kia → khác trang nên đọc `location` ném lỗi → chỉ focus, không tải lại;
 *  - trình duyệt chặn cửa sổ (null) → mở ngay ở tab hiện tại. Vì sao không thử `open(_blank)` lần nữa: bộ chặn chặn
 *    luôn lần đó, bấm sẽ không có tác dụng gì.
 */
export function openApp(href: string, code: string, win: WinLike): void {
  const w = win.open('', windowName(code))
  if (!w) {
    win.location.assign(href)
    return
  }
  try {
    if (w.location.href === 'about:blank') w.location.href = href
  } catch {
    // tab cũ của app kia — khác trang, không đọc được địa chỉ: giữ nguyên trang đang mở
  }
  w.focus()
}
