/**
 * Giọng đọc tiếng Việt của bài Kegel (FH-013) — phần thuần: pha nào đọc câu nào. File âm thanh tạo sẵn ở
 * src/assets/voice/<ClipId>.mp3 (scripts/gen-voice.py), phát ở app/voice.ts. Tài liệu: docs/features/kegel.md.
 */
import { phaseText, type RhythmPhase } from './rhythm'

export type ClipId = 'siet' | 'siet-giu' | 'tha-long' | 'hit-vao' | 'hit-vao-tha-long' | 'tho-ra' | 'xong'

/** Chữ trên màn hình → câu đọc. Theo chữ chứ không theo kiểu pha: "Giữ siết" và "Siết" cùng kiểu nhưng đọc khác. */
const CLIP_BY_TEXT: Record<string, ClipId> = {
  Siết: 'siet',
  'Giữ siết': 'siet-giu',
  'Thả lỏng': 'tha-long',
  'Hít vào': 'hit-vao',
  'Hít vào, thả lỏng': 'hit-vao-tha-long',
  'Thở ra': 'tho-ra',
}

/** Câu đọc khi vào pha; null = chưa có câu (nơi gọi phát tiếng tít). */
export const clipForPhase = (ph: RhythmPhase): ClipId | null => CLIP_BY_TEXT[phaseText(ph)] ?? null
