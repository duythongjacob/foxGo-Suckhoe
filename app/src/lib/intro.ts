/**
 * Thời gian giữ màn tải (như Muse: chạy hết hiệu ứng rồi mới vào trang) — hàm thuần, có test.
 * Nơi dùng: src/app/preload.ts. Mốc khớp CSS màn tải trong index.html (chấm "hít vào" một nhịp 1.4s).
 */
export const INTRO_MS = 1600

/** Còn phải chờ bao lâu (ms) tính từ lúc trang bắt đầu tải; giảm chuyển động → 0 */
export function introWait(elapsedMs: number, reduced: boolean): number {
  return reduced ? 0 : Math.max(0, INTRO_MS - elapsedMs)
}
