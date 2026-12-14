/**
 * Mẫu chuyển động dùng chung (thông số như trang chủ FoxGo Mind): danh sách hiện lần lượt từng mục, mục trượt lên nhẹ
 * bằng lò xo. Ngắn (< 0.5s cả danh sách vừa màn) để không bắt người dùng chờ.
 */
import type { Transition, Variants } from 'motion/react'

/** Cha của danh sách: con hiện cách nhau 0.05s */
export const listV: Variants = { show: { transition: { staggerChildren: 0.05 } } }

/** Một mục: mờ → rõ, trượt lên 14px */
export const itemV: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 260, damping: 26 } },
}

/** Vào trang */
export const pageIn = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.32, ease: [0.2, 0.7, 0.2, 1] } satisfies Transition,
}
