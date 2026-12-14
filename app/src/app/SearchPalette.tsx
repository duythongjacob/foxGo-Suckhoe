/**
 * Tìm kiếm toàn cục (PRD-007, chép cách làm bảng lệnh Ctrl+K của FoxGo Work FW-038): một ô gõ để tìm và làm ngay.
 *  - Mở: Ctrl+K / ⌘K, phím `/` (khi không đang gõ chữ), nút kính lúp trên thanh trên.
 *  - Chưa gõ: "Làm ngay" (Bình tĩnh, Nghỉ mắt, Uống 1 ly, Bắt đầu tập trung, Chấm hôm nay) + các trang.
 *  - Gõ (không dấu): Làm ngay · Trang · Kegel · Thở & thiền · Thả lỏng · Động tác · Buổi tập · ghi chú Nhật ký.
 *    Kết quả bài tập mở thẳng bài (`#/kegel?bai=…`, `#/van-dong?dong=…`), ghi chú mở đúng ngày Nhật ký.
 *  - ↑ / ↓ chọn, Enter chạy, Esc đóng.
 * Ghi chú chỉ tìm trong dữ liệu đã tải trên máy (90 ngày), không gửi đi đâu. Hàm thuần: lib/search.ts.
 * Tài liệu: docs/features/tim-kiem.md.
 */
import {
  BookOutlined,
  EyeOutlined,
  FileTextOutlined,
  HeartOutlined,
  ReadOutlined,
  RightOutlined,
  RocketOutlined,
  ThunderboltOutlined,
  UnorderedListOutlined,
} from '@ant-design/icons'
import { Input, Modal, type InputRef } from 'antd'
import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { search, staticIndex, type SearchGroup, type SearchItem } from '@/lib/search'
import { openCalm } from './calmStore'
import { openEyes } from './eyesStore'
import { startFocus } from './focusStore'
import { closeSearch, useSearchOpen } from './searchStore'
import { useUser } from './userContext'
import { useWater } from './useWater'
import { DropIcon } from './WaterButton'

const ICON: Record<SearchGroup, ReactNode> = {
  'Làm ngay': <ThunderboltOutlined />,
  Trang: <RightOutlined />,
  Kegel: <HeartOutlined />,
  'Thở & thiền': <ReadOutlined />,
  'Thả lỏng': <ReadOutlined />,
  'Động tác': <RocketOutlined />,
  'Buổi tập': <UnorderedListOutlined />,
  'Nhật ký': <BookOutlined />,
}
const ACTION_ICON: Record<string, ReactNode> = {
  'a-calm': <HeartOutlined />,
  'a-eyes': <EyeOutlined />,
  'a-eyes2': <EyeOutlined />,
  'a-water': <DropIcon />,
  'a-rate': <FileTextOutlined />,
}

export default function SearchPalette() {
  const open = useSearchOpen()
  const { journal } = useUser()
  const { drink } = useWater()
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const input = useRef<InputRef>(null)
  const list = useRef<HTMLUListElement>(null)
  const index = useMemo(staticIndex, [])
  const items = useMemo(() => search(index, journal, q), [index, journal, q])

  const close = () => {
    setQ('')
    setSel(0)
    closeSearch()
  }
  const run = (it: SearchItem | undefined) => {
    if (!it) return
    close()
    if ('hash' in it.to) {
      window.location.hash = it.to.hash
      return
    }
    switch (it.to.action) {
      case 'calm':
        return openCalm()
      case 'eyes':
        return openEyes('quick')
      case 'eyesLong':
        return openEyes('long')
      case 'water':
        return void drink()
      case 'focus':
        startFocus()
        window.location.hash = '#/tap-trung'
    }
  }

  // giữ dòng đang chọn trong khung nhìn khi đi bằng phím
  useEffect(() => {
    list.current?.querySelector<HTMLElement>(`[data-i="${sel}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [sel])

  return (
    <Modal
      open={open}
      onCancel={close}
      footer={null}
      closable={false}
      width={600}
      className="fh-search"
      destroyOnHidden
      // AntD đưa con trỏ vào khung hộp thoại sau hiệu ứng mở → autoFocus của ô nhập bị mất; đặt lại khi mở xong
      afterOpenChange={(o) => o && input.current?.focus()}
    >
      <Input
        ref={input}
        autoFocus
        size="large"
        allowClear
        placeholder="Tìm bài tập, động tác, trang, ghi chú nhật ký… (không cần dấu)"
        value={q}
        onChange={(e) => {
          setQ(e.target.value)
          setSel(0)
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault()
            setSel((i) => Math.min(i + 1, items.length - 1))
          } else if (e.key === 'ArrowUp') {
            e.preventDefault()
            setSel((i) => Math.max(i - 1, 0))
          } else if (e.key === 'Enter') run(items[sel])
        }}
        aria-label="Tìm kiếm"
        aria-controls="fh-search-list"
        aria-activedescendant={items[sel] ? `fh-sr-${items[sel].key}` : undefined}
      />
      {items.length ? (
        <ul ref={list} id="fh-search-list" className="fh-search-list" role="listbox" aria-label="Kết quả">
          {items.map((it, i) => (
            <Fragment key={it.key}>
              {(i === 0 || items[i - 1].group !== it.group) && (
                <li role="presentation" className="fh-search-group">
                  {it.group}
                </li>
              )}
              <li
                id={`fh-sr-${it.key}`}
                data-i={i}
                role="option"
                aria-selected={i === sel}
                className={i === sel ? 'is-sel' : undefined}
                onMouseEnter={() => setSel(i)}
                onClick={() => run(it)}
              >
                <span className="fh-search-ic" aria-hidden>
                  {ACTION_ICON[it.key] ?? ICON[it.group]}
                </span>
                <span className="fh-search-label">{it.label}</span>
                {it.sub && <small className="fh-search-sub">{it.sub}</small>}
              </li>
            </Fragment>
          ))}
        </ul>
      ) : (
        <p className="fh-search-empty">Không thấy “{q}”. Thử từ khác, VD “thở”, “bụng”, “mắt”, “ngủ”.</p>
      )}
      <p className="fh-muted fh-small fh-search-foot">
        ↑↓ chọn · Enter mở · Esc đóng · Ctrl+K hoặc / để mở ở mọi trang
      </p>
    </Modal>
  )
}
