/**
 * Bọc app dùng hiệu ứng motion (chép từ FoxGo Mind): LazyMotion + domAnimation (gói nhỏ) và MotionConfig
 * reducedMotion="user" — máy bật "giảm chuyển động" thì motion tự bỏ hiệu ứng dịch chuyển; `reduce` (cài đặt
 * "Giảm chuyển động") ép bỏ kể cả khi máy không bật.
 * Dùng `m.*` (không dùng `motion.*`) bên trong — `strict` báo lỗi nếu lỡ dùng. Thư viện `motion` đóng gói vào app,
 * không gọi mạng. Mẫu chuyển động dùng chung: `src/components/motionPresets.ts`.
 */
import type { ReactNode } from 'react'
import { LazyMotion, MotionConfig, domAnimation } from 'motion/react'

export default function MotionRoot({ children, reduce = false }: { children: ReactNode; reduce?: boolean }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion={reduce ? 'always' : 'user'}>{children}</MotionConfig>
    </LazyMotion>
  )
}
