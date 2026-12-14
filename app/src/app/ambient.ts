/**
 * Máy phát nhạc thư giãn — store ngoài React (useSyncExternalStore) để phát tiếp khi chuyển trang. Chép từ FoxGo Mind
 * `app/ambient.ts` (âm tự tạo) và thêm danh sách phát nhạc trên máy (anh yêu cầu 14/12/2026).
 *
 * Âm TỰ TẠO từ nhiễu + dao động, không tải file, không gọi mạng:
 *   - rain:  nhiễu hồng qua lọc thông dải (~1.2 kHz) + "giọt" ngẫu nhiên
 *   - waves: nhiễu nâu, âm lượng lên xuống theo dao động chậm 0.1 Hz (≈ 10 giây một con sóng)
 *   - brown: nhiễu nâu (tích phân nhiễu trắng) — trầm, êm
 *   - pad:   4 sóng sin của hợp âm (A2 E3 A3 C#4) lệch nhẹ tần số → ngân, qua lọc thông thấp
 * Nhạc của bạn: nhiều file / cả thư mục → danh sách phát (lần lượt / ngẫu nhiên / lặp một bài). File chỉ mở bằng
 * object URL trong trình duyệt — không tải lên đâu, Firestore không lưu tên bài. Chrome/Edge máy tính nhớ được thư
 * mục (File System Access API, handle lưu IndexedDB `fh-music`) — mở lại app chỉ cần bấm cho phép.
 * Media Session: tên bài + phát/dừng/bài trước/bài sau trên màn khóa điện thoại, phím media.
 * Trình duyệt chặn tự phát âm thanh → chỉ bắt đầu khi người dùng bấm. Lựa chọn nhớ ở localStorage `fh.ambient`.
 * Hàm thuần: lib/ambient.ts. Tài liệu: docs/features/nhac-thu-gian.md.
 */
import { useSyncExternalStore } from 'react'
import {
  DEFAULT_PREFS,
  gainOf,
  isAudioFile,
  nextIndex,
  normalizePrefs,
  prevIndex,
  sortTracks,
  trackTitle,
  type AmbientPrefs,
  type PlayMode,
  type SoundId,
} from '@/lib/ambient'

const KEY = 'fh.ambient'

/** Một bài trên máy: File đọc thẳng (chọn file) hoặc handle (thư mục nhớ được, mở lại cần xin quyền) */
interface Track {
  name: string
  file?: File
  handle?: FileSystemFileHandleLike
}

/** Kiểu tối thiểu của File System Access API (TypeScript DOM chưa có đủ ở mọi bản) */
interface FileSystemFileHandleLike {
  kind: 'file'
  name: string
  getFile(): Promise<File>
}
interface FileSystemDirectoryHandleLike {
  kind: 'directory'
  name: string
  values(): AsyncIterable<FileSystemFileHandleLike | FileSystemDirectoryHandleLike>
  queryPermission?(o: { mode: 'read' }): Promise<PermissionState>
  requestPermission?(o: { mode: 'read' }): Promise<PermissionState>
}

export interface AmbientState extends AmbientPrefs {
  playing: boolean
  /** Mốc tắt (ms) khi có hẹn giờ */
  endsAt: number | null
  /** Tên bài trong danh sách (đã bỏ đuôi) */
  tracks: string[]
  /** Bài đang chọn trong danh sách, -1 = chưa có */
  current: number
  /** Tên thư mục đã nhớ (Chrome/Edge) — có mà chưa có bài = cần bấm cho phép lại */
  folderName: string | null
  /** Bài vừa chọn không phát được */
  fileError: boolean
}

function readPrefs(): AmbientPrefs {
  try {
    return normalizePrefs(JSON.parse(localStorage.getItem(KEY) ?? 'null'))
  } catch {
    return DEFAULT_PREFS
  }
}

let state: AmbientState = {
  ...readPrefs(),
  playing: false,
  endsAt: null,
  tracks: [],
  current: -1,
  folderName: null,
  fileError: false,
}
const subs = new Set<() => void>()
function set(patch: Partial<AmbientState>) {
  state = { ...state, ...patch }
  try {
    const { sound, volume, timerMin, playMode } = state
    localStorage.setItem(KEY, JSON.stringify({ sound, volume, timerMin, playMode }))
  } catch {
    /* chỉ trong phiên */
  }
  subs.forEach((f) => f())
}

// ---------- Web Audio (âm tự tạo) ----------
let ctx: AudioContext | null = null
let master: GainNode | null = null
let stopCurrent: (() => void) | null = null
let timer: ReturnType<typeof setTimeout> | null = null
/** Hệ số giảm âm khi chuông thiền kêu (1 = bình thường) */
let duckK = 1
let duckTimer: ReturnType<typeof setTimeout> | null = null

function audio(): { ctx: AudioContext; master: GainNode } {
  if (!ctx) {
    const AC =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)
  }
  return { ctx, master: master! }
}

/** Bộ đệm nhiễu 4 giây, phát lặp. Nhiễu nâu = tích phân nhiễu trắng (năng lượng dồn về tần số thấp). */
function noiseBuffer(c: AudioContext, kind: 'brown' | 'pink'): AudioBuffer {
  const len = c.sampleRate * 4
  const buf = c.createBuffer(1, len, c.sampleRate)
  const d = buf.getChannelData(0)
  if (kind === 'brown') {
    let last = 0
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1
      last = (last + 0.02 * w) / 1.02
      d[i] = last * 3.5
    }
  } else {
    // nhiễu hồng — bộ lọc của Paul Kellet (rút gọn)
    let b0 = 0
    let b1 = 0
    let b2 = 0
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1
      b0 = 0.99765 * b0 + w * 0.099046
      b1 = 0.963 * b1 + w * 0.2965164
      b2 = 0.57 * b2 + w * 1.0526913
      d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.11
    }
  }
  return buf
}

function loopNoise(c: AudioContext, kind: 'brown' | 'pink') {
  const src = c.createBufferSource()
  src.buffer = noiseBuffer(c, kind)
  src.loop = true
  return src
}

/** Dựng chuỗi âm cho `sound`, nối vào `out`; trả hàm dừng. (Nguyên văn từ Mind.) */
function build(sound: Exclude<SoundId, 'file'>, c: AudioContext, out: AudioNode): () => void {
  const nodes: AudioScheduledSourceNode[] = []
  const start = (n: AudioScheduledSourceNode) => {
    n.start()
    nodes.push(n)
  }
  let interval: ReturnType<typeof setInterval> | null = null

  if (sound === 'brown') {
    const n = loopNoise(c, 'brown')
    n.connect(out)
    start(n)
  } else if (sound === 'waves') {
    const n = loopNoise(c, 'brown')
    const g = c.createGain()
    g.gain.value = 0.55
    const lfo = c.createOscillator()
    lfo.frequency.value = 0.1
    const depth = c.createGain()
    depth.gain.value = 0.45
    lfo.connect(depth).connect(g.gain)
    const lp = c.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 900
    n.connect(lp).connect(g).connect(out)
    start(n)
    start(lfo)
  } else if (sound === 'rain') {
    const n = loopNoise(c, 'pink')
    const bp = c.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 1200
    bp.Q.value = 0.6
    const g = c.createGain()
    g.gain.value = 1.4
    n.connect(bp).connect(g).connect(out)
    start(n)
    // giọt mưa: tiếng "tách" ngắn, ngẫu nhiên vài lần mỗi giây
    const dropBuf = c.createBuffer(1, Math.floor(c.sampleRate * 0.03), c.sampleRate)
    const dd = dropBuf.getChannelData(0)
    for (let i = 0; i < dd.length; i++) dd[i] = (Math.random() * 2 - 1) * (1 - i / dd.length) ** 3
    interval = setInterval(() => {
      for (let k = 0; k < 3; k++) {
        if (Math.random() > 0.6) continue
        const s = c.createBufferSource()
        s.buffer = dropBuf
        const f = c.createBiquadFilter()
        f.type = 'highpass'
        f.frequency.value = 2000 + Math.random() * 3000
        const dg = c.createGain()
        dg.gain.value = 0.05 + Math.random() * 0.1
        s.connect(f).connect(dg).connect(out)
        s.start(c.currentTime + Math.random() * 0.3)
      }
    }, 300)
  } else {
    // pad — A2 E3 A3 C#4, mỗi nốt 2 sóng lệch 0.3% cho cảm giác "ngân"
    const lp = c.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 1100
    const g = c.createGain()
    g.gain.value = 0.12
    lp.connect(g).connect(out)
    for (const f of [110, 164.81, 220, 277.18])
      for (const det of [0.997, 1.003]) {
        const o = c.createOscillator()
        o.type = 'sine'
        o.frequency.value = f * det
        o.connect(lp)
        start(o)
      }
    const lfo = c.createOscillator()
    lfo.frequency.value = 0.05
    const depth = c.createGain()
    depth.gain.value = 500
    lfo.connect(depth).connect(lp.frequency)
    start(lfo)
  }
  return () => {
    if (interval) clearInterval(interval)
    for (const n of nodes)
      try {
        n.stop()
        n.disconnect()
      } catch {
        /* đã dừng */
      }
  }
}

// ---------- Nhạc trên máy ----------
let list: Track[] = []
let fileEl: HTMLAudioElement | null = null
let fileUrl: string | null = null
/** Thư mục đã nhớ nhưng chưa được cho phép đọc lại (Chrome hỏi quyền mỗi lần mở) */
let savedDir: FileSystemDirectoryHandleLike | null = null

function el(): HTMLAudioElement {
  if (!fileEl) {
    fileEl = new Audio()
    fileEl.preload = 'auto'
    fileEl.addEventListener('ended', () => {
      const i = nextIndex(state.playMode, state.current, list.length)
      if (i >= 0) void playTrack(i)
    })
  }
  return fileEl
}

function applyVolume() {
  const v = gainOf(state.volume) * duckK
  if (master && ctx) master.gain.setTargetAtTime(state.playing && state.sound !== 'file' ? v : 0, ctx.currentTime, 0.3)
  if (fileEl) fileEl.volume = Math.min(1, v * 1.5)
}

function stopSound() {
  stopCurrent?.()
  stopCurrent = null
  fileEl?.pause()
}

function armTimer() {
  if (timer) clearTimeout(timer)
  timer = null
  const endsAt = state.timerMin ? Date.now() + state.timerMin * 60_000 : null
  if (endsAt) timer = setTimeout(() => ambient.stop(), endsAt - Date.now())
  return endsAt
}

/** Thông tin màn khóa / phím media */
function mediaSession() {
  const ms = 'mediaSession' in navigator ? navigator.mediaSession : null
  if (!ms) return
  const title =
    state.sound === 'file' ? (state.tracks[state.current] ?? 'Nhạc của bạn') : 'Nhạc thư giãn — âm tự tạo'
  try {
    ms.metadata = new MediaMetadata({ title, artist: 'Fox.SứcKhỏe', artwork: [{ src: '/icon.svg', sizes: 'any' }] })
    ms.playbackState = state.playing ? 'playing' : 'paused'
    ms.setActionHandler('play', () => ambient.play())
    ms.setActionHandler('pause', () => ambient.stop())
    const hasList = state.sound === 'file' && list.length > 1
    ms.setActionHandler('nexttrack', hasList ? () => ambient.next() : null)
    ms.setActionHandler('previoustrack', hasList ? () => ambient.prev() : null)
  } catch {
    // trình duyệt cũ thiếu một số hành động
  }
}

async function playTrack(i: number) {
  const t = list[i]
  if (!t) return
  stopSound()
  try {
    const file = t.file ?? (await t.handle!.getFile())
    if (fileUrl) URL.revokeObjectURL(fileUrl)
    fileUrl = URL.createObjectURL(file)
    const a = el()
    a.src = fileUrl
    // lặp một bài → để thẻ audio tự lặp (không nghỉ giữa hai lần)
    a.loop = state.playMode === 'one'
    set({ sound: 'file', current: i, playing: true, fileError: false, endsAt: state.playing ? state.endsAt : armTimer() })
    applyVolume()
    await a.play()
  } catch {
    set({ playing: false, fileError: true })
  }
  mediaSession()
}

async function setList(tracks: Track[], folderName: string | null) {
  list = sortTracks(tracks.filter((t) => isAudioFile(t.name, t.file?.type)))
  set({ tracks: list.map((t) => trackTitle(t.name)), current: -1, folderName, fileError: false })
  if (list.length) await playTrack(state.playMode === 'shuffle' ? Math.floor(Math.random() * list.length) : 0)
  else set({ fileError: true })
}

// ---------- Nhớ thư mục (IndexedDB) ----------
const DB = 'fh-music'
function idb<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(DB, 1)
    open.onupgradeneeded = () => open.result.createObjectStore('kv')
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const tx = open.result.transaction('kv', mode)
      const req = fn(tx.objectStore('kv'))
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
      tx.oncomplete = () => open.result.close()
    }
  })
}

async function readDir(dir: FileSystemDirectoryHandleLike, prefix = '', depth = 0): Promise<Track[]> {
  const out: Track[] = []
  for await (const h of dir.values()) {
    if (h.kind === 'file') out.push({ name: `${prefix}${h.name}`, handle: h })
    // đi sâu 2 cấp (thư mục album) — đủ cho thư mục nhạc thường gặp, không quét cả ổ đĩa
    else if (depth < 2) out.push(...(await readDir(h, `${prefix}${h.name}/`, depth + 1)))
  }
  return out
}

/** Trình duyệt có File System Access API (Chrome / Edge máy tính) */
export const canRememberFolder = () => typeof window !== 'undefined' && 'showDirectoryPicker' in window

// Mở app: đọc thư mục đã nhớ (chưa đọc file — cần người dùng bấm cho phép)
if (typeof indexedDB !== 'undefined' && canRememberFolder())
  idb<FileSystemDirectoryHandleLike | undefined>('readonly', (s) => s.get('dir'))
    .then((d) => {
      if (d) {
        savedDir = d
        set({ folderName: d.name })
      }
    })
    .catch(() => {})

export const ambient = {
  subscribe(f: () => void) {
    subs.add(f)
    return () => subs.delete(f)
  },
  get: () => state,

  /** Phát (phải gọi trong sự kiện bấm của người dùng). */
  play(sound: SoundId = state.sound) {
    if (sound === 'file') {
      if (!list.length) return set({ sound: 'file', playing: false })
      void playTrack(state.current >= 0 ? state.current : 0)
      return
    }
    stopSound()
    const { ctx: c, master: m } = audio()
    void c.resume()
    stopCurrent = build(sound, c, m)
    set({ sound, playing: true, endsAt: armTimer() })
    applyVolume()
    mediaSession()
  },
  stop() {
    if (timer) clearTimeout(timer)
    timer = null
    set({ playing: false, endsAt: null })
    applyVolume()
    fileEl?.pause()
    // chờ âm nhỏ dần rồi mới dừng hẳn (tránh tiếng "bụp")
    setTimeout(() => {
      if (!state.playing) stopSound()
    }, 600)
    mediaSession()
  },
  toggle() {
    if (state.playing) ambient.stop()
    else ambient.play()
  },
  setVolume(volume: number) {
    set({ volume })
    applyVolume()
  },
  setTimer(timerMin: number) {
    set({ timerMin })
    if (state.playing) set({ endsAt: armTimer() })
  },
  setPlayMode(playMode: PlayMode) {
    set({ playMode })
    if (fileEl) fileEl.loop = playMode === 'one'
  },
  next() {
    if (list.length) void playTrack(nextIndex(state.playMode, state.current, list.length, true))
  },
  prev() {
    if (list.length) void playTrack(prevIndex(state.current, list.length))
  },
  pick(i: number) {
    void playTrack(i)
  },
  /** Chọn file (một hoặc nhiều) hoặc cả thư mục qua <input> — chỉ đọc trong trình duyệt, không tải lên đâu. */
  useFiles(files: FileList | File[]) {
    const arr = Array.from(files)
    const folder = arr[0]?.webkitRelativePath?.split('/')[0] || null
    void setList(
      arr.map((f) => ({ name: f.webkitRelativePath || f.name, file: f })),
      folder,
    )
  },
  /** Chrome / Edge: chọn thư mục và nhớ để lần sau mở lại nhanh */
  async pickFolder() {
    const w = window as unknown as { showDirectoryPicker(o?: object): Promise<FileSystemDirectoryHandleLike> }
    let dir: FileSystemDirectoryHandleLike
    try {
      dir = await w.showDirectoryPicker({ id: 'fh-music', mode: 'read' })
    } catch {
      return // bấm Hủy
    }
    savedDir = dir
    idb('readwrite', (s) => s.put(dir, 'dir')).catch(() => {})
    await setList(await readDir(dir), dir.name)
  },
  /** Mở lại thư mục đã nhớ (cần một cú bấm để trình duyệt hỏi quyền) */
  async reopenFolder() {
    if (!savedDir) return
    try {
      const ok =
        (await savedDir.queryPermission?.({ mode: 'read' })) === 'granted' ||
        (await savedDir.requestPermission?.({ mode: 'read' })) === 'granted'
      if (!ok) return
      await setList(await readDir(savedDir), savedDir.name)
    } catch {
      set({ fileError: true })
    }
  },
  /** Quên thư mục đã nhớ */
  forgetFolder() {
    savedDir = null
    idb('readwrite', (s) => s.delete('dir')).catch(() => {})
    set({ folderName: null })
  },
  /** Chuông thiền kêu → nhạc nhỏ còn 30% trong `sec` giây rồi to lại */
  duck(sec: number) {
    if (!state.playing) return
    duckK = 0.3
    applyVolume()
    if (duckTimer) clearTimeout(duckTimer)
    duckTimer = setTimeout(() => {
      duckK = 1
      applyVolume()
    }, sec * 1000)
  },
}

/** Trạng thái nhạc thư giãn trong component. */
export const useAmbient = () => useSyncExternalStore(ambient.subscribe, ambient.get, ambient.get)
