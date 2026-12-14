/**
 * Uống / bớt ly hôm nay (PRD-006) — dùng ở nút giọt nước trên thanh trên và lời nhắc. Ghi vào Nhật ký của ngày
 * (gộp với các ô sẵn có — firebaseSource ghi đè cả tài liệu). Hiện số mới ngay (lạc quan) trong lúc chờ Firestore báo
 * về; lỗi / chưa đăng nhập → trả lại số đã lưu. Uống → chu kỳ nhắc tính lại từ lúc đó (waterStore.markWater).
 * Tài liệu: docs/features/uong-nuoc.md.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { cleanEntry } from '@/lib/journal'
import type { JournalEntry } from '@/lib/types'
import { cupsOf, drink as addCup, timesOf, undrink } from '@/lib/water'
import { useUser } from './userContext'
import { markWater } from './waterStore'

export function useWater() {
  const { today, journal, saveJournal } = useUser()
  const saved = journal.get(today)
  const [local, setLocal] = useState<Partial<JournalEntry> | null>(null)
  /** bản mới nhất — bấm liên tiếp nhanh không ghi đè nhau */
  const latest = useRef<Partial<JournalEntry> | undefined>(saved)
  useEffect(() => {
    latest.current = saved
    setLocal(null)
  }, [saved])

  const apply = useCallback(
    async (next: Partial<JournalEntry> & { date: string }) => {
      const before = latest.current
      latest.current = next
      setLocal(next)
      const ok = await saveJournal(cleanEntry(next, Date.now()))
      if (!ok) {
        latest.current = before
        setLocal(null)
      }
      return ok
    },
    [saveJournal],
  )

  const drink = useCallback(async () => {
    const ok = await apply(addCup(latest.current, today, Date.now()))
    if (ok) markWater()
    return ok
  }, [apply, today])
  const undo = useCallback(() => apply(undrink(latest.current, today)), [apply, today])

  const cur = local ?? saved
  return { cups: cupsOf(cur), times: timesOf(cur), drink, undo }
}
