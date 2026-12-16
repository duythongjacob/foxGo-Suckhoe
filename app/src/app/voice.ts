/**
 * Phát giọng đọc tiếng Việt khi đổi pha (FH-013). File mp3 nằm trong app (src/assets/voice) — không dùng giọng của
 * trình duyệt: nhiều máy không có giọng Việt, giọng "online" thì gửi chữ ra ngoài. Đang đọc thì nhạc thư giãn tự nhỏ
 * lại. Chưa tải xong / lỗi → gọi `fallback` (tiếng tít) để người tập không lỡ nhịp. Tài liệu: docs/features/kegel.md.
 */
import type { ClipId } from '@/lib/voice'
import { ambient } from './ambient'
import { audioContext } from './chime'

const files = import.meta.glob<string>('../assets/voice/*.mp3', {
  eager: true,
  query: '?url',
  import: 'default',
})
const urlOf = (id: ClipId) => files[`../assets/voice/${id}.mp3`]

/** Byte của file, tải trước khi bấm Bắt đầu (giải mã cần AudioContext, chỉ tạo được sau cú bấm) */
const bytes = new Map<string, ArrayBuffer>()
const decoded = new Map<ClipId, AudioBuffer>()
let current: AudioBufferSourceNode | null = null
/** Tăng mỗi lần đọc / dừng — câu giải mã xong muộn mà đã có câu mới thì bỏ */
let turn = 0

/** Tải sẵn mọi câu (gọi khi mở trang). Lỗi mạng → lần mở trang sau thử lại. */
export function preloadVoice(): void {
  for (const url of Object.values(files)) {
    if (bytes.has(url)) continue
    fetch(url)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((b) => bytes.set(url, b))
      .catch(() => {})
  }
}

/** Ngắt câu đang đọc (tạm dừng, làm lại, rời trang) */
export function stopVoice(): void {
  turn++
  current?.stop()
  current = null
}

/** Đọc một câu, ngắt câu trước. `delaySec`: chờ (VD sau tiếng "ting ting"). */
export async function speak(id: ClipId, fallback?: () => void, delaySec = 0): Promise<void> {
  stopVoice()
  const mine = turn
  const c = audioContext()
  const raw = bytes.get(urlOf(id))
  if (!c || !raw) return fallback?.()
  try {
    let buf = decoded.get(id)
    if (!buf) {
      // slice: decodeAudioData lấy luôn bộ nhớ của mảng truyền vào
      buf = await c.decodeAudioData(raw.slice(0))
      decoded.set(id, buf)
    }
    if (mine !== turn) return
    const src = c.createBufferSource()
    src.buffer = buf
    src.connect(c.destination)
    src.start(c.currentTime + delaySec)
    current = src
    ambient.duck(delaySec + buf.duration + 0.2)
  } catch {
    if (mine === turn) fallback?.()
  }
}
