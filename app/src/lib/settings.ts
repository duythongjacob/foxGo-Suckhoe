/**
 * Cài đặt giao diện + tập luyện trên máy này (chép từ FoxGo Muse PRD-009, bỏ phần trang trí thẻ nghe): kiểu, mặc
 * định, bảng giá trị, đọc giá trị lưu (hàm thuần, có test). Lưu localStorage `fh.settings` (không lên Firestore — tùy
 * chọn từng thiết bị: điện thoại muốn rung, máy tính thì không). Sáng/tối ở khóa riêng `fh.theme` (src/lib/theme.ts),
 * chế độ máy tính ở `fh.desktopMode` (src/lib/desktopMode.ts) — cả hai được script đầu `index.html` đọc trước khi vẽ.
 * Script đó cũng đọc nền, cỡ chữ, màu nhấn ở đây — đổi tên khóa / giá trị thì sửa cả `index.html` (test kiểm khớp).
 * Tài liệu: docs/features/cai-dat.md.
 */

export const SETTINGS_KEY = 'fh.settings'

export type ScaleKey = 'small' | 'medium' | 'large'
export type BackgroundKey = 'plain' | 'dots' | 'grid'
export type AccentKey = 'rose' | 'teal' | 'sky' | 'indigo' | 'violet' | 'amber'

export interface AppSettings {
  /** Cỡ chữ = phóng cả giao diện (CSS zoom) */
  scale: ScaleKey
  background: BackgroundKey
  /** Màu nhấn (chấm, quả cầu, vòng tiến độ) */
  accent: AccentKey
  /** Ép giảm chuyển động kể cả khi máy không bật (máy bật thì luôn giảm) */
  reduceMotion: boolean
  /** Âm báo đổi pha / xong bài (Kegel, thở, thiền) */
  sound: boolean
  /** Giọng đọc tiếng Việt thay tiếng tít ở Kegel — chỉ kêu khi `sound` bật */
  voice: boolean
  /** Rung khi đổi pha (điện thoại hỗ trợ Vibration API) */
  vibrate: boolean
}

export const DEFAULT_SETTINGS: AppSettings = {
  scale: 'medium',
  background: 'dots',
  accent: 'rose',
  reduceMotion: false,
  sound: true,
  voice: true,
  vibrate: true,
}

export const SCALES: Record<ScaleKey, { label: string; zoom: number }> = {
  small: { label: 'Nhỏ', zoom: 0.92 },
  medium: { label: 'Vừa', zoom: 1 },
  large: { label: 'Lớn', zoom: 1.08 },
}

export const BACKGROUNDS: Record<BackgroundKey, { label: string; hint: string }> = {
  plain: { label: 'Trơn', hint: 'Gọn, sạch' },
  dots: { label: 'Giấy chấm', hint: 'Như FoxGo Mind' },
  grid: { label: 'Caro', hint: 'Lưới ô vuông mảnh' },
}

/**
 * Màu nhấn: `light` cho nền sáng, `dark` (sáng hơn) cho nền tối — cặp Tailwind 600 / 400. Đỏ hồng là màu của
 * Fox.SứcKhỏe (docs/MA_APP.md ở gốc). Script index.html có bản sao — test kiểm khớp.
 */
export const ACCENTS: Record<AccentKey, { label: string; light: string; dark: string }> = {
  rose: { label: 'Đỏ hồng', light: '#e11d48', dark: '#fb7185' },
  teal: { label: 'Ngọc', light: '#0d9488', dark: '#2dd4bf' },
  sky: { label: 'Xanh trời', light: '#0284c7', dark: '#38bdf8' },
  indigo: { label: 'Chàm', light: '#4f46e5', dark: '#818cf8' },
  violet: { label: 'Tím', light: '#7c3aed', dark: '#a78bfa' },
  amber: { label: 'Hổ phách', light: '#d97706', dark: '#fbbf24' },
}

/** Mã màu nhấn theo chế độ đang vẽ */
export const accentColor = (k: AccentKey, dark: boolean) => (dark ? ACCENTS[k].dark : ACCENTS[k].light)

const isKey = <K extends string>(m: Record<K, unknown>, v: unknown): v is K =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(m, v)

const bool = (v: unknown, d: boolean) => (typeof v === 'boolean' ? v : d)

/** Giá trị đọc từ bộ nhớ (có thể hỏng / cũ) → cài đặt hợp lệ; trường lạ → mặc định. */
export function normalizeSettings(raw: unknown): AppSettings {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const d = DEFAULT_SETTINGS
  return {
    scale: isKey(SCALES, r.scale) ? r.scale : d.scale,
    background: isKey(BACKGROUNDS, r.background) ? r.background : d.background,
    accent: isKey(ACCENTS, r.accent) ? r.accent : d.accent,
    reduceMotion: bool(r.reduceMotion, d.reduceMotion),
    sound: bool(r.sound, d.sound),
    voice: bool(r.voice, d.voice),
    vibrate: bool(r.vibrate, d.vibrate),
  }
}

/** Đã đúng mặc định chưa (để tắt nút "Khôi phục mặc định") */
export const isDefaultSettings = (s: AppSettings) =>
  (Object.keys(DEFAULT_SETTINGS) as (keyof AppSettings)[]).every((k) => s[k] === DEFAULT_SETTINGS[k])
