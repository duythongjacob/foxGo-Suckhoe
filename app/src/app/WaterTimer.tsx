/**
 * Bộ nhắc uống nước chạy ngầm (PRD-006, chép FoxGo Work `WellnessTimer`) — gắn ở Root cạnh FocusTimer, không vẽ gì
 * ngoài thông báo:
 *  - 30 giây kiểm tra một lần (lib/water.ts dueWater): theo chu kỳ, trong giờ thức, KHÔNG nhắc khi đang trong pha tập
 *    trung (đợi giờ nghỉ), khi tạm tắt, hoặc đã đủ mục tiêu.
 *  - Thông báo góc dưới phải 60 giây: "Để sau 10 phút" · "Đã uống 1 ly". Tab đang ẩn + đã cho phép → thêm thông báo
 *    của hệ điều hành (Notification API — chạy trong máy, không qua dịch vụ ngoài).
 *  - Nhiều tab: ghi mốc "đã nhắc" vào localStorage trước khi hiện → tab khác thấy và không nhắc trùng.
 * Tài liệu: docs/features/uong-nuoc.md.
 */
import { App as AntApp, Button, Space } from 'antd'
import { useEffect } from 'react'
import { isRunning } from '@/lib/focus'
import { dueWater } from '@/lib/water'
import { tick } from './chime'
import { useFocus, useNow } from './focusStore'
import { useWater } from './useWater'
import { freshRemind, markWater, useWaterSettings, waterLater } from './waterStore'

const KEY = 'fh-water'
const TITLE = 'Uống nước thôi'
const BODY = 'Một ly nước giúp tỉnh táo hơn — uống từng ngụm. Uống xong bấm "Đã uống 1 ly".'

export default function WaterTimer() {
  const { notification } = AntApp.useApp()
  const cfg = useWaterSettings()
  const p = useFocus()
  const { cups, drink } = useWater()
  const now = useNow(cfg.on, 30_000)

  useEffect(() => {
    const focusing = p.phase === 'focus' && isRunning(p)
    if (!dueWater(freshRemind(), cfg, Date.now(), focusing, cups)) return
    markWater()
    const close = () => notification.destroy(KEY)
    notification.open({
      key: KEY,
      message: TITLE,
      description: BODY,
      duration: 60,
      placement: 'bottomRight',
      actions: (
        <Space wrap>
          <Button
            size="small"
            onClick={() => {
              waterLater(10)
              close()
            }}
          >
            Để sau 10 phút
          </Button>
          <Button
            size="small"
            type="primary"
            onClick={() => {
              void drink()
              close()
            }}
          >
            Đã uống 1 ly
          </Button>
        </Space>
      ),
    })
    if (cfg.sound) tick(620)
    // tab đang ẩn (anh đang ở cửa sổ khác) → thông báo hệ điều hành
    if (cfg.notify && document.hidden && 'Notification' in window && Notification.permission === 'granted') {
      try {
        const n = new Notification(TITLE, { body: BODY, tag: KEY, icon: '/favicon.svg' })
        n.onclick = () => {
          window.focus()
          n.close()
        }
      } catch {
        /* một số trình duyệt di động chỉ cho thông báo qua Service Worker — đã có thông báo trong app */
      }
    }
  }, [now, cfg, p, cups, drink, notification])

  return null
}
