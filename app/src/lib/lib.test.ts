/** Test hàm thuần: ngày, route, sáng/tối, máy nhịp, phiên tập, nhạc thư giãn. */
import { describe, expect, it } from 'vitest'
import {
  gainOf,
  isAudioFile,
  nextIndex,
  normalizePrefs,
  prevIndex,
  remainingSec,
  sortTracks,
  trackTitle,
  DEFAULT_PREFS,
} from './ambient'
import { addDays, dateVN, dayMonth, lastNDays, toIso, weekdayShort } from './dates'
import { BREATHS, exerciseName, KEGEL } from './exercises'
import { average, cleanEntry, hasData, series, sleepHours } from './journal'
import { phaseChanged, phaseText, stateAt, totalSec, type RhythmProgram } from './rhythm'
import { parseRoute, routeHash, href } from './route'
import {
  DEFAULT_GOALS,
  goalProgress,
  minutesText,
  newSessionId,
  normalizeGoals,
  shouldSave,
  streak,
  totalsByDay,
} from './sessions'
import { nextTheme, parseTheme, resolveTheme } from './theme'
import type { Session } from './types'

describe('dates', () => {
  it('giờ máy, cộng ngày qua tháng / năm, định dạng', () => {
    expect(toIso(new Date(2026, 11, 14, 23, 30))).toBe('2026-12-14')
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
    expect(lastNDays('2026-12-14', 3)).toEqual(['2026-12-12', '2026-12-13', '2026-12-14'])
    expect(weekdayShort('2026-12-14')).toBe('T2')
    expect(dayMonth('2026-12-14')).toBe('14/12')
    expect(dateVN('2026-12-14')).toBe('14/12/2026')
  })
})

describe('route', () => {
  it('đọc và dựng hash; lạ → Hôm nay', () => {
    expect(parseRoute('#/kegel')).toEqual({ name: 'kegel' })
    expect(parseRoute('#/tho')).toEqual({ name: 'breath' })
    expect(parseRoute('#/tap-trung?x=1')).toEqual({ name: 'focus' })
    expect(parseRoute('#/nhat-ky/2026')).toEqual({ name: 'journal' })
    expect(parseRoute('#/lich-su')).toEqual({ name: 'history' })
    expect(parseRoute('')).toEqual({ name: 'home' })
    expect(parseRoute('#/la')).toEqual({ name: 'home' })
    expect(routeHash({ name: 'home' })).toBe('#/')
    expect(href('breath')).toBe('#/tho')
  })
})

describe('theme', () => {
  it('sáng / tối / theo máy', () => {
    expect(resolveTheme('system', true)).toBe('dark')
    expect(resolveTheme('light', true)).toBe('light')
    expect(nextTheme('dark')).toBe('light')
    expect(parseTheme('x')).toBe('system')
  })
})

describe('rhythm', () => {
  const p: RhythmProgram = {
    phases: [
      { kind: 'squeeze', sec: 3 },
      { kind: 'release', sec: 3 },
    ],
    reps: 2,
  }

  it('tính pha, giây còn lại, tiến độ theo thời gian đã trôi', () => {
    expect(totalSec(p)).toBe(12)
    const a = stateAt(p, 0)
    expect(a).toMatchObject({ done: false, rep: 0, phaseIndex: 0, phaseLeft: 3, progress: 0 })
    expect(phaseText(a.phase)).toBe('Siết')
    expect(stateAt(p, 2100)).toMatchObject({ phaseIndex: 0, phaseLeft: 1 })
    expect(stateAt(p, 3000)).toMatchObject({ phaseIndex: 1, phaseLeft: 3 })
    const b = stateAt(p, 7000)
    expect(b).toMatchObject({ rep: 1, phaseIndex: 0, repsDone: 1 })
    expect(b.progress).toBeCloseTo(7 / 12)
    expect(stateAt(p, 12000)).toMatchObject({ done: true, repsDone: 2, progress: 1 })
    expect(stateAt(p, -50)).toMatchObject({ rep: 0, phaseIndex: 0 })
  })

  it('nhận biết đổi pha (để phát âm báo đúng một lần)', () => {
    expect(phaseChanged(stateAt(p, 100), stateAt(p, 900))).toBe(false)
    expect(phaseChanged(stateAt(p, 2900), stateAt(p, 3100))).toBe(true)
    expect(phaseChanged(stateAt(p, 11900), stateAt(p, 12100))).toBe(true)
  })

  it('dữ liệu bài giống artifact: 6 bài Kegel, bài thở 4-7-8', () => {
    expect(KEGEL.map((k) => k.id)).toEqual(['basic', 'mid', 'adv', 'quick', 'relax', 'breath'])
    expect(totalSec(KEGEL[0])).toBe(60)
    expect(totalSec(KEGEL[3])).toBe(40)
    expect(BREATHS.find((b) => b.id === '478')?.phases.map((x) => x.sec)).toEqual([4, 7, 8])
    expect(exerciseName('kegel', 'adv')).toBe('Kegel · Nâng cao')
  })
})

describe('sessions', () => {
  const s = (date: string, kind: Session['kind'], done: boolean, durationSec = 60): Session => ({
    id: `${date}-${kind}-${durationSec}`,
    kind,
    exercise: 'x',
    date,
    startedAt: 0,
    durationSec,
    done,
  })

  it('gom theo ngày: hiệp Kegel đủ bài, phút thư giãn, tập trung', () => {
    const t = totalsByDay([
      s('2026-12-14', 'kegel', true),
      s('2026-12-14', 'kegel', false, 40),
      s('2026-12-14', 'breath', true, 120),
      s('2026-12-14', 'meditate', false, 300),
      s('2026-12-14', 'focus', true, 1500),
    ]).get('2026-12-14')!
    expect(t).toEqual({ kegelSets: 1, calmSec: 420, focusSec: 1500, moveSec: 0, sessions: 5, active: true })
    expect(goalProgress(t, DEFAULT_GOALS)).toEqual({ kegelSets: 1 / 3, calmMin: 0.7, focusMin: 0.5, moveMin: 0 })
  })

  it('chuỗi ngày: cần ≥ 1 bài hoàn thành; hôm nay chưa tập chưa đứt chuỗi', () => {
    const by = totalsByDay([
      s('2026-12-11', 'kegel', true),
      s('2026-12-12', 'breath', true),
      s('2026-12-13', 'focus', true),
      s('2026-12-14', 'kegel', false, 45),
    ])
    expect(streak(by, '2026-12-14')).toBe(3)
    expect(streak(by, '2026-12-13')).toBe(3)
    expect(streak(by, '2026-12-16')).toBe(0)
    by.set('2026-12-14', { ...by.get('2026-12-14')!, active: true })
    expect(streak(by, '2026-12-14')).toBe(4)
  })

  it('lưu phiên, mục tiêu, chữ thời lượng, mã phiên', () => {
    expect(shouldSave(10, false)).toBe(false)
    expect(shouldSave(10, true)).toBe(true)
    expect(shouldSave(45, false)).toBe(true)
    expect(normalizeGoals({ kegelSets: 99, calmMin: 'x', focusMin: 30.4 })).toEqual({
      kegelSets: 10,
      calmMin: 10,
      focusMin: 30,
      moveMin: 10,
    })
    expect(normalizeGoals(null)).toEqual(DEFAULT_GOALS)
    expect(minutesText(0)).toBe('0 phút')
    expect(minutesText(20)).toBe('dưới 1 phút')
    expect(minutesText(4500)).toBe('1 giờ 15 phút')
    expect(newSessionId(1000, () => 0.5)).toMatch(/^rs-[0-9a-z]{6}$/)
  })
})

describe('journal', () => {
  it('giờ ngủ qua nửa đêm, giờ sai → null', () => {
    expect(sleepHours('23:15', '06:45')).toBe(7.5)
    expect(sleepHours('01:00', '07:00')).toBe(6)
    expect(sleepHours('25:00', '07:00')).toBeNull()
    expect(sleepHours(undefined, '07:00')).toBeNull()
  })

  it('dọn dữ liệu trước khi lưu, chuỗi biểu đồ, trung bình', () => {
    expect(
      cleanEntry({ date: '2026-12-14', sleepFrom: '23:00', sleepTo: 'x', waterCups: 6, weightKg: 68.46, mood: 9, note: '  ổn ' }, 5),
    ).toEqual({ date: '2026-12-14', updatedAt: 5, sleepFrom: '23:00', waterCups: 6, weightKg: 68.5, note: 'ổn' })
    expect(hasData({ date: 'd', updatedAt: 1 })).toBe(false)
    const j = new Map([['2026-12-14', { date: '2026-12-14', updatedAt: 1, waterCups: 5 }]])
    expect(series(j, ['2026-12-13', '2026-12-14'], (e) => e.waterCups)).toEqual([null, 5])
    expect(average([null, 4, 5])).toBe(4.5)
    expect(average([null])).toBeNull()
  })
})

describe('ambient', () => {
  it('đọc lựa chọn lưu, âm lượng, hẹn giờ', () => {
    expect(normalizePrefs(null)).toEqual(DEFAULT_PREFS)
    expect(normalizePrefs({ sound: 'pad', volume: 250, timerMin: 30, playMode: 'shuffle' })).toEqual({
      sound: 'pad',
      volume: 100,
      timerMin: 30,
      playMode: 'shuffle',
    })
    expect(normalizePrefs({ timerMin: 7, playMode: 'x' })).toMatchObject({ timerMin: 0, playMode: 'order' })
    expect(gainOf(50)).toBe(0.25)
    expect(remainingSec(null, 0)).toBeNull()
    expect(remainingSec(10_500, 0)).toBe(11)
  })

  it('lọc file nhạc, tên bài, xếp theo số', () => {
    expect(isAudioFile('a.MP3')).toBe(true)
    expect(isAudioFile('cover.jpg')).toBe(false)
    expect(isAudioFile('x.bin', 'audio/mpeg')).toBe(true)
    expect(trackTitle('Nhạc/Thiền/01 - Mưa rừng.mp3')).toBe('01 - Mưa rừng')
    expect(sortTracks([{ name: '10 b.mp3' }, { name: '2 a.mp3' }]).map((t) => t.name)).toEqual([
      '2 a.mp3',
      '10 b.mp3',
    ])
  })

  it('bài kế / bài trước theo cách phát', () => {
    expect(nextIndex('order', 2, 3)).toBe(0)
    expect(nextIndex('one', 1, 3)).toBe(1)
    expect(nextIndex('one', 1, 3, true)).toBe(2)
    expect(nextIndex('shuffle', 1, 3, false, () => 0.9)).toBe(2)
    expect(nextIndex('shuffle', 1, 3, false, () => 0.1)).toBe(0)
    expect(nextIndex('shuffle', 0, 1)).toBe(0)
    expect(nextIndex('order', 0, 0)).toBe(-1)
    expect(prevIndex(0, 4)).toBe(3)
  })
})
