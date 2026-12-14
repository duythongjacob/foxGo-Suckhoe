/**
 * Bộ xử lý Tập trung chạy ngầm (chép từ FoxGo Mind FM-030). Gắn ở Root, không vẽ gì (đồng hồ hiển thị ở FocusClock /
 * trang Tập trung):
 *  - Mỗi giây kiểm tra hết giờ → ghi phút (trên máy) + một phiên tập `focus` (đồng bộ, tính vào Hôm nay / chuỗi
 *    ngày), âm báo nhẹ, lời nhắc, chuyển pha (chưa tự chạy — chờ người dùng bấm, tránh đếm khi đã rời máy).
 *  - Hết phiên mà hôm nay đã chạm giới hạn lành mạnh → lời nhắc dừng hẳn (chống kiệt sức).
 *  - Tiêu đề tab hiện "12:34 · Tập trung" khi đang chạy.
 *  - Bật "Nhắc nghỉ mắt" (PRD-004): pha tập trung ≥ 30 phút tới mốc 20 / 40… phút → tiếng tít nhẹ + lời nhắc góc
 *    màn hình có nút mở bài 30 giây. Đồng hồ tập trung KHÔNG dừng. Mốc ghi ở app/eyesStore.ts → nhiều tab không nhắc trùng.
 * Kho trạng thái: app/focusStore.ts. Hàm thời gian: lib/focus.ts. Tài liệu: docs/features/tap-trung.md.
 */
import { App as AntApp, Button } from 'antd'
import { useEffect, useRef } from 'react'
import { eyeNudge } from '@/lib/eyes'
import { capLevel, finishIfDue, hm, isRunning, leftMs, mmss, PHASE_LABEL } from '@/lib/focus'
import { chime, tick } from './chime'
import { nudgeMark, openEyes, setNudgeMark } from './eyesStore'
import {
  freshFocus,
  logMinutes,
  setFocus,
  useFocus,
  useFocusLog,
  useFocusSettings,
  useNow,
} from './focusStore'
import { useUser } from './userContext'

export default function FocusTimer() {
  const { today, addSession } = useUser()
  const { message, notification } = AntApp.useApp()
  const p = useFocus()
  const cfg = useFocusSettings()
  const log = useFocusLog()
  const now = useNow(isRunning(p))
  const title = useRef(document.title)

  // hết giờ → ghi phút + chuyển pha. Đọc trạng thái mới nhất từ máy: tab khác có thể đã xử lý rồi → không ghi trùng.
  useEffect(() => {
    if (!isRunning(p) || now < (p.endsAt ?? Infinity)) return
    const cur = freshFocus()
    const r = finishIfDue(cur, Date.now(), cfg)
    if (!r) return
    setFocus(r.next)
    if (cfg.sound) chime()
    if (!r.minutes) {
      message.info('Hết giờ nghỉ — sẵn sàng thì bấm Bắt đầu.', 6)
      return
    }
    logMinutes(today, r.minutes)
    addSession({
      kind: 'focus',
      exercise: 'pomodoro',
      startedAt: cur.startedAt ?? Date.now() - r.minutes * 60_000,
      durationSec: r.minutes * 60,
      done: true,
    })
    const total = (log[today] ?? 0) + r.minutes
    if (capLevel(total, cfg) === 'over')
      message.warning(
        `Hôm nay bạn đã tập trung ${hm(total)} — vượt mức bạn đặt. Dừng ở đây và nghỉ thật sự nhé.`,
        10,
      )
    else
      message.success(
        `Xong ${r.minutes} phút tập trung — giờ nghỉ ${r.next.durationMin} phút, rời màn hình nhé.`,
        6,
      )
  }, [now, p, cfg, today, log, message, addSession])

  // nhắc nghỉ mắt giữa phiên tập trung dài (đồng hồ vẫn chạy)
  useEffect(() => {
    if (!cfg.eyeNudge || !isRunning(p) || p.startedAt === null) return
    const r = eyeNudge(p, now, nudgeMark(p.startedAt))
    if (r.mark === nudgeMark(p.startedAt)) return
    setNudgeMark(p.startedAt, r.mark)
    if (!r.fire) return
    if (cfg.sound) tick(520)
    notification.info({
      key: 'fh-eye-nudge',
      message: 'Nhìn xa 20 giây nhé',
      description: 'Mắt đã nhìn màn hình 20 phút. Đồng hồ tập trung vẫn chạy.',
      placement: 'bottomRight',
      duration: 20,
      actions: (
        <Button
          type="primary"
          size="small"
          onClick={() => {
            notification.destroy('fh-eye-nudge')
            openEyes('quick')
          }}
        >
          Bắt đầu
        </Button>
      ),
    })
  }, [now, p, cfg, notification])

  // tiêu đề tab: "12:34 · Tập trung" khi đang chạy, trả lại tên app khi dừng
  useEffect(() => {
    if (isRunning(p)) document.title = `${mmss(leftMs(p, now))} · ${PHASE_LABEL[p.phase]}`
    else document.title = title.current
  }, [p, now])
  useEffect(() => {
    const t = title.current
    return () => {
      document.title = t
    }
  }, [])

  return null
}
