// BẢN CHÉP từ shared/foxgo-apps — sửa ở gốc rồi chạy: node tools/sync-foxgo-shared.mjs · sha256:e3f295b0e4eaa3b61cfe429c11a5fc60eed93693ca8897abc1e9b5e78ef14419
/**
 * Nút chuyển ứng dụng FoxGo (FD-017, PRD-002 mục 5.1–5.2): nút lưới trên thanh trên → bảng các app FoxGo, mỗi app một
 * chấm màu như favicon. Máy tính: Popover kính mờ; điện thoại: Drawer dưới, lưới 2 cột. App đang mở không bấm được
 * (không hiện nhãn trạng thái chữ — quy ước toàn hệ sinh thái). Bấm app → `openApp` (mở / quay về tab riêng của app đó); Ctrl+bấm, chuột giữa → như link thường.
 * Icon do app truyền vào (Mind: Lucide, app khác: Ant Design) — file này không import thư viện icon.
 */
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { Button, Drawer, Popover, Tooltip } from 'antd'
import { appsFor, claimWindowName, openApp, shouldIntercept, type FoxGoApp } from './foxApps'
import './app-switcher.css'

/** Chấm màu của app (chấm đặc + quầng nhạt, đổi tông khi giao diện tối) — dùng cả ở Ctrl+K */
export function AppDot({ app }: { app: FoxGoApp }) {
  const style = { '--sw-c': app.accent, '--sw-cd': app.accentDark } as CSSProperties
  return <span className="fx-sw-dot" aria-hidden="true" style={style} />
}

export interface AppSwitcherProps {
  /** Mã app đang chạy, VD 'FM' */
  self: string
  /** Icon của nút */
  icon: ReactNode
  /** true → Drawer dưới (điện thoại); false → Popover */
  mobile: boolean
  /** Có → `<button className>` (thanh trên kiểu `fw-hdr-btn`); không → antd `Button` */
  buttonClassName?: string
}

export default function AppSwitcher({ self, icon, mobile, buttonClassName }: AppSwitcherProps) {
  const [open, setOpen] = useState(false)
  const btn = useRef<HTMLButtonElement>(null)
  const list = useRef<HTMLUListElement>(null)
  /** Đóng bằng Esc / chọn app / nút đóng Drawer → trả focus về nút; bấm ra chỗ khác (VD ô nhập) → để focus ở đó */
  const refocus = useRef(false)
  const apps = appsFor(self)

  // tab mở bằng dấu trang chưa có tên → đặt tên để app khác bấm quay về đúng tab này (không mở tab trùng)
  useEffect(() => claimWindowName(window, self), [self])

  const links = () => [...(list.current?.querySelectorAll<HTMLAnchorElement>('a.fx-sw-item') ?? [])]
  const close = () => {
    refocus.current = true
    setOpen(false)
  }
  /** Mở: focus mục đầu tiên có link; đóng có chủ đích: trả focus về nút (người dùng bàn phím không bị lạc) */
  const afterOpenChange = (o: boolean) => {
    if (o) links()[0]?.focus()
    else if (refocus.current) {
      // Vì sao kiểm tra: Popover / Tooltip của antd bọc nút có lúc ghi đè ref bằng đối tượng không phải phần tử DOM
      // (gặp ở nút `buttonClassName`) — gọi thẳng .focus() làm sập cả app khi bấm Esc đóng bảng.
      const el: unknown = btn.current
      if (el instanceof HTMLElement) el.focus()
    }
    if (!o) refocus.current = false
  }

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      close()
      return
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    const all = links()
    if (!all.length) return
    e.preventDefault()
    const i = all.indexOf(document.activeElement as HTMLAnchorElement)
    const n = all.length
    all[e.key === 'ArrowDown' ? (i + 1) % n : (i - 1 + n) % n]?.focus()
  }

  const onPick = (e: MouseEvent, href: string, code: string) => {
    if (!shouldIntercept(e)) return
    e.preventDefault()
    openApp(href, code, window)
    close()
  }

  const content = (
    <div className="fx-sw" onKeyDown={onKey}>
      <div className="fx-sw-title">Ứng dụng FoxGo</div>
      <ul
        ref={list}
        role="menu"
        aria-label="Ứng dụng FoxGo"
        className={mobile ? 'fx-sw-list is-grid' : 'fx-sw-list'}
      >
        {apps.map((a) => {
          const body = (
            <>
              <AppDot app={a} />
              <span className="fx-sw-text">
                <span className="fx-sw-name">{a.name}</span>
                <span className="fx-sw-sub">{a.tagline}</span>
              </span>
            </>
          )
          return (
            <li key={a.code} role="none">
              {a.current ? (
                <div
                  className="fx-sw-item is-current"
                  role="menuitem"
                  aria-disabled="true"
                  aria-current="true"
                  style={{ '--sw-accent': a.accent } as CSSProperties}
                >
                  {body}
                </div>
              ) : (
                <a
                  className="fx-sw-item"
                  role="menuitem"
                  href={a.href}
                  title={a.href}
                  onClick={(e) => onPick(e, a.href, a.code)}
                >
                  {body}
                </a>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )

  const aria = { 'aria-label': 'Chuyển ứng dụng', 'aria-haspopup': 'menu' as const, 'aria-expanded': open }
  // Máy tính: Popover tự bật/tắt khi bấm; điện thoại: nút tự mở Drawer
  const onClick = mobile ? () => setOpen(true) : undefined
  const button = buttonClassName ? (
    <button ref={btn} type="button" className={buttonClassName} onClick={onClick} {...aria}>
      {icon}
    </button>
  ) : (
    <Button ref={btn} icon={icon} onClick={onClick} {...aria} />
  )

  return (
    <>
      <Tooltip title="Chuyển ứng dụng (Ctrl+K)" open={open ? false : undefined}>
        {mobile ? (
          button
        ) : (
          <Popover
            content={content}
            trigger="click"
            placement="bottomRight"
            open={open}
            onOpenChange={setOpen}
            afterOpenChange={afterOpenChange}
            rootClassName="fx-sw-pop"
            arrow={false}
          >
            {button}
          </Popover>
        )}
      </Tooltip>
      {mobile && (
        <Drawer
          open={open}
          onClose={close}
          afterOpenChange={afterOpenChange}
          placement="bottom"
          height="auto"
          rootClassName="fx-sw-drawer"
          closable={false}
          title={null}
        >
          {content}
        </Drawer>
      )}
    </>
  )
}
