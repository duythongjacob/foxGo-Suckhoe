/**
 * Thanh trên (khung chép từ FoxGo Muse): chấm linh vật + chữ "SứcKhỏe" (anh bỏ "Fox." 14/12/2026) về Hôm nay · thanh trang (máy tính; điện
 * thoại dùng thanh dưới — app/Root.tsx BottomNav) · viên đồng hồ Tập trung khi đang chạy · nút Bình tĩnh (PRD-002) · nút nhạc thư giãn · nút chuyển
 * ứng dụng FoxGo (FD-017) · kính lúp tìm kiếm (PRD-007) · giọt nước uống nước (PRD-006, app/WaterButton.tsx) · bánh răng Cài đặt · tài khoản (tên, Lịch sử, Đăng xuất). Tài liệu: docs/features/khung-app.md.
 */
import {
  AppstoreOutlined,
  BookOutlined,
  HeartOutlined,
  GoogleOutlined,
  HistoryOutlined,
  LineChartOutlined,
  LogoutOutlined,
  SearchOutlined,
  SettingOutlined,
} from '@ant-design/icons'
import { Avatar, Button, Dropdown, Tag, Tooltip } from 'antd'
import HealthDot from '@/components/HealthDot'
import { openSearch } from './searchStore'
import WaterButton from './WaterButton'
import { isTestEnv } from '@/data'
import { href, NAV, type RouteName } from '@/lib/route'
import AppSwitcher from '@/shared/foxgo/AppSwitcher'
import AmbientButton from './AmbientButton'
import { openCalm } from './calmStore'
import FocusClock from './FocusClock'
import { navigate } from './hooks'
import { useSettings } from './settingsStore'
import { useUser } from './userContext'

export default function TopBar({ mobile, current }: { mobile: boolean; current: RouteName }) {
  const { user, signIn, signOut } = useUser()
  const { setDrawerOpen } = useSettings()

  return (
    <header className="fh-top">
      <div className="fh-top-in">
        <a href={href('home')} className="fh-brand" aria-label="SứcKhỏe — Hôm nay">
          <HealthDot size={30} />
          <span className="fh-brand-name">
            <b>SứcKhỏe</b>
          </span>
        </a>
        {isTestEnv && <Tag bordered={false}>Test</Tag>}

        {!mobile ? (
          <nav className="fh-nav" aria-label="Trang">
            {NAV.map((n) => (
              <a key={n.name} href={href(n.name)} aria-current={current === n.name ? 'page' : undefined}>
                {n.label}
              </a>
            ))}
          </nav>
        ) : (
          <span className="fh-grow" />
        )}

        <div className="fh-top-actions">
          <FocusClock />
          <Tooltip title="Tìm kiếm (Ctrl+K hoặc /)">
            <button type="button" className="fh-icon-btn" aria-label="Tìm kiếm" onClick={openSearch}>
              <SearchOutlined />
            </button>
          </Tooltip>
          <WaterButton compact={mobile} />
          <Tooltip title="Bình tĩnh — thở 2 phút (phím B)">
            <button
              type="button"
              className="fh-icon-btn fh-calm-btn"
              aria-label="Bình tĩnh — thở 2 phút"
              onClick={openCalm}
            >
              <HeartOutlined />
            </button>
          </Tooltip>
          <AmbientButton />
          <AppSwitcher self="FH" icon={<AppstoreOutlined />} mobile={mobile} buttonClassName="fh-icon-btn" />
          <Tooltip title="Cài đặt">
            <Button
              type="text"
              shape="circle"
              icon={<SettingOutlined />}
              aria-label="Cài đặt"
              onClick={() => setDrawerOpen(true)}
            />
          </Tooltip>
          {user ? (
            <Dropdown
              trigger={['click']}
              menu={{
                items: [
                  {
                    key: 'me',
                    disabled: true,
                    label: (
                      <div className="fh-me">
                        <b>{user.name}</b>
                        {user.email && <span>{user.email}</span>}
                      </div>
                    ),
                  },
                  { type: 'divider' },
                  ...(mobile
                    ? [
                        {
                          key: 'journal',
                          icon: <BookOutlined />,
                          label: 'Nhật ký',
                          onClick: () => navigate({ name: 'journal' }),
                        },
                        {
                          key: 'report',
                          icon: <LineChartOutlined />,
                          label: 'Đánh giá ngày',
                          onClick: () => navigate({ name: 'report' }),
                        },
                      ]
                    : []),
                  {
                    key: 'history',
                    icon: <HistoryOutlined />,
                    label: 'Lịch sử tập',
                    onClick: () => navigate({ name: 'history' }),
                  },
                  { key: 'out', icon: <LogoutOutlined />, label: 'Đăng xuất', onClick: () => void signOut() },
                ],
              }}
            >
              <button type="button" className="fh-avatar-btn" aria-label={`Tài khoản ${user.name}`}>
                <Avatar size={32} src={user.photo} alt="">
                  {user.name.slice(0, 1).toUpperCase()}
                </Avatar>
              </button>
            </Dropdown>
          ) : user === null ? (
            mobile ? (
              <Button
                type="primary"
                shape="circle"
                icon={<GoogleOutlined />}
                aria-label="Đăng nhập"
                onClick={() => void signIn()}
              />
            ) : (
              <Button type="primary" icon={<GoogleOutlined />} onClick={() => void signIn()}>
                Đăng nhập
              </Button>
            )
          ) : null}
        </div>
      </div>
    </header>
  )
}
