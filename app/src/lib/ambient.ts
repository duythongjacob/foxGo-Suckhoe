/**
 * Nhạc thư giãn — danh sách âm, hẹn giờ tắt, danh sách phát nhạc trên máy (hàm thuần, có test). Máy phát thật (Web
 * Audio + thẻ audio) ở app/ambient.ts.
 *
 * Chép từ "Nhạc nền" của FoxGo Mind (anh chọn 17/11/2026: âm TỰ TẠO trong trình duyệt — không file, không mạng, không
 * bản quyền; không YouTube / Spotify) và nâng phần "nhạc từ máy" (anh yêu cầu 14/12/2026): chọn nhiều file hoặc cả
 * thư mục → danh sách phát lần lượt / ngẫu nhiên / lặp một bài. File chỉ đọc trong trình duyệt, không tải lên đâu.
 * Tài liệu: docs/features/nhac-thu-gian.md.
 */

export type SoundId = 'rain' | 'waves' | 'brown' | 'pad' | 'file'

export interface SoundDef {
  id: SoundId
  vi: string
  desc: string
}

export const SOUNDS: readonly SoundDef[] = [
  { id: 'rain', vi: 'Mưa', desc: 'Mưa rơi đều — che tiếng ồn xung quanh' },
  { id: 'waves', vi: 'Sóng biển', desc: 'Sóng lên xuống chậm, nhịp khoảng 10 giây' },
  { id: 'brown', vi: 'Nhiễu nâu', desc: 'Tiếng ù trầm, êm hơn nhiễu trắng — dễ ngủ' },
  { id: 'pad', vi: 'Đàn ngân', desc: 'Hợp âm ngân nhẹ, đổi chậm — hợp thiền' },
  { id: 'file', vi: 'Nhạc của bạn', desc: 'Chọn file hoặc thư mục nhạc trên máy (không tải lên đâu)' },
]

/** Hẹn giờ tắt (phút); 0 = không hẹn */
export const TIMER_OPTIONS = [0, 15, 30, 45, 60, 90] as const

/** Cách phát danh sách nhạc trên máy */
export type PlayMode = 'order' | 'shuffle' | 'one'

export const PLAY_MODES: Record<PlayMode, string> = {
  order: 'Lần lượt',
  shuffle: 'Ngẫu nhiên',
  one: 'Lặp một bài',
}

export interface AmbientPrefs {
  sound: SoundId
  /** 0–100 */
  volume: number
  timerMin: number
  playMode: PlayMode
}

export const DEFAULT_PREFS: AmbientPrefs = { sound: 'rain', volume: 40, timerMin: 0, playMode: 'order' }

/** Đọc lựa chọn đã lưu (thiếu / sai → mặc định từng mục). */
export function normalizePrefs(raw: unknown): AmbientPrefs {
  const r = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
  const sound = SOUNDS.some((s) => s.id === r.sound) ? (r.sound as SoundId) : DEFAULT_PREFS.sound
  const v =
    typeof r.volume === 'number' && Number.isFinite(r.volume) ? Math.round(r.volume) : DEFAULT_PREFS.volume
  const t = (TIMER_OPTIONS as readonly number[]).includes(r.timerMin as number)
    ? (r.timerMin as number)
    : DEFAULT_PREFS.timerMin
  const playMode =
    typeof r.playMode === 'string' && r.playMode in PLAY_MODES ? (r.playMode as PlayMode) : DEFAULT_PREFS.playMode
  // "Nhạc của bạn" cần chọn lại file sau khi tải lại trang (file không lưu) — giữ lựa chọn để bảng điều khiển mở đúng
  // mục, máy phát tự về âm mặc định nếu chưa có bài nào.
  return { sound, volume: Math.min(100, Math.max(0, v)), timerMin: t, playMode }
}

/** Âm lượng 0–100 → hệ số khuếch đại. Tai người nghe theo thang log → bình phương cho thanh trượt "đều tay". */
export const gainOf = (volume: number) => (Math.min(100, Math.max(0, volume)) / 100) ** 2

/** Còn bao nhiêu giây tới lúc tắt (null = không hẹn). */
export function remainingSec(endsAt: number | null, now: number): number | null {
  if (endsAt === null) return null
  return Math.max(0, Math.ceil((endsAt - now) / 1000))
}

/** 1500 → "25:00" */
export function mmss(sec: number): string {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

/** Đuôi file nhạc trình duyệt thường phát được */
const AUDIO_EXT = /\.(mp3|m4a|aac|ogg|oga|opus|wav|flac|webm)$/i

/** File (theo tên + kiểu MIME) có phải nhạc không — chọn cả thư mục thì lẫn ảnh bìa, file .txt… */
export const isAudioFile = (name: string, type = '') => type.startsWith('audio/') || AUDIO_EXT.test(name)

/** Tên bài hiển thị: bỏ đuôi, bỏ đường dẫn thư mục */
export const trackTitle = (name: string) => name.replace(/^.*[\\/]/, '').replace(/\.[^.]+$/, '')

/** Xếp bài theo tên, số trong tên xếp theo giá trị ("2 - …" trước "10 - …") */
export const sortTracks = <T extends { name: string }>(list: T[]) =>
  [...list].sort((a, b) => a.name.localeCompare(b.name, 'vi', { numeric: true, sensitivity: 'base' }))

/**
 * Bài kế tiếp khi một bài phát hết (hoặc bấm "bài sau").
 *  - order: bài kế, hết danh sách quay lại đầu
 *  - shuffle: bài ngẫu nhiên khác bài đang phát (danh sách 1 bài → chính nó)
 *  - one: chính bài đó khi tự hết bài; bấm "bài sau" (`manual`) thì vẫn sang bài kế
 */
export function nextIndex(mode: PlayMode, cur: number, len: number, manual = false, rnd = Math.random): number {
  if (len <= 0) return -1
  if (len === 1) return 0
  if (mode === 'one' && !manual) return cur
  if (mode === 'shuffle') {
    const k = Math.floor(rnd() * (len - 1))
    return k >= cur ? k + 1 : k
  }
  return (cur + 1) % len
}

/** Bài trước (bấm "bài trước"): lùi một bài, đầu danh sách → bài cuối */
export const prevIndex = (cur: number, len: number) => (len <= 0 ? -1 : (cur - 1 + len) % len)
