/**
 * Âm báo tự tạo bằng Web Audio (không file, không mạng) — chép từ FoxGo Mind `app/chime.ts`, thêm chuông thiền.
 *  - tick(): tiếng "tít" ngắn khi đổi pha (Kegel siết 660 Hz / thả 440 Hz — như artifact)
 *  - chime(): "ting ting" khi xong bài / hết giờ Pomodoro
 *  - bell(): chuông thiền ngân ~4 giây; trong lúc chuông kêu, nhạc thư giãn tự nhỏ lại (app/ambient.ts duck)
 * Dùng chung một AudioContext — bài thở 5 phút đổi pha vài chục lần, mỗi lần tạo context mới thì trình duyệt chặn.
 * Phải gọi lần đầu trong một cú bấm (trình duyệt chỉ cho phát âm sau thao tác người dùng). Lỗi → bỏ qua.
 */
import { ambient } from './ambient'

let ctx: AudioContext | null = null

/** AudioContext dùng chung (giọng đọc app/voice.ts cũng dùng) — null khi trình duyệt không hỗ trợ */
export function audioContext(): AudioContext | null {
  try {
    const Ctx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    ctx ??= new Ctx()
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

/** Một nốt sin có đường bao lên nhanh – tắt dần */
function note(c: AudioContext, freq: number, at: number, peak: number, len: number) {
  const o = c.createOscillator()
  const g = c.createGain()
  o.frequency.value = freq
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(peak, at + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, at + len)
  o.connect(g).connect(c.destination)
  o.start(at)
  o.stop(at + len + 0.02)
}

/** Tiếng "tít" rất ngắn khi đổi pha */
export function tick(freq = 660): void {
  const c = audioContext()
  if (c) note(c, freq, c.currentTime, 0.12, 0.15)
}

/** "Ting ting" khi xong bài */
export function chime(): void {
  const c = audioContext()
  if (!c) return
  ;[880, 1320].forEach((f, i) => note(c, f, c.currentTime + i * 0.18, 0.18, 0.6))
}

/** Chuông thiền: nốt trầm + bội âm lệch nhẹ, ngân ~4 giây. `times` = số tiếng (bắt đầu 1, kết thúc 3). */
export function bell(times = 1): void {
  const c = audioContext()
  if (!c) return
  ambient.duck(times * 2.2 + 2)
  for (let i = 0; i < times; i++) {
    const at = c.currentTime + i * 2.2
    note(c, 432, at, 0.2, 4)
    note(c, 432 * 2.76, at, 0.06, 2.5)
    note(c, 432 * 5.4, at, 0.025, 1.2)
  }
}

/** Rung ngắn (điện thoại có Vibration API) */
export function buzz(ms = 60): void {
  try {
    navigator.vibrate?.(ms)
  } catch {
    // không hỗ trợ
  }
}
