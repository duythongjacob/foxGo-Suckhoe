/** Test giọng đọc: mọi pha của mọi bài Kegel đều có câu đọc và file âm thanh. */
import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { KEGEL } from './exercises'
import { clipForPhase } from './voice'

const hasFile = (id: string) => existsSync(new URL(`../assets/voice/${id}.mp3`, import.meta.url))

describe('voice', () => {
  it('mọi pha Kegel có câu đọc + file mp3', () => {
    for (const ex of KEGEL)
      for (const ph of ex.phases) {
        const id = clipForPhase(ph)
        expect(id, `${ex.id}/${ph.kind}`).not.toBeNull()
        expect(hasFile(id!), `${id}.mp3`).toBe(true)
      }
    expect(hasFile('xong')).toBe(true)
  })

  it('đọc theo chữ của pha; chữ lạ → null', () => {
    expect(clipForPhase({ kind: 'squeeze', sec: 3 })).toBe('siet')
    expect(clipForPhase({ kind: 'squeeze', sec: 10, label: 'Giữ siết' })).toBe('siet-giu')
    expect(clipForPhase({ kind: 'hold', sec: 4 })).toBeNull()
  })
})
