/**
 * Ngăn "Cài đặt" (chép FoxGo Muse PRD-009, nút bánh răng trên thanh trên) — bố cục như ngăn của FoxGo Mind
 * (SettingsDrawer): Giao diện (chế độ, màu nhấn, điện thoại / máy tính) · Chữ (cỡ chữ) · Nền trang (trơn / chấm /
 * lưới) · Khi tập (âm báo, giọng đọc, rung) · Hiệu ứng (giảm chuyển động). Áp dụng ngay, lưu trên máy này (SettingsProvider). Máy tính: ngăn bên phải; điện
 * thoại: trượt từ dưới lên. Tài liệu: docs/features/cai-dat.md.
 */
import {
  CheckOutlined,
  DesktopOutlined,
  MobileOutlined,
  MoonOutlined,
  ReloadOutlined,
  SunOutlined,
} from '@ant-design/icons'
import { Alert, Button, Drawer, Segmented, Switch } from 'antd'
import type { CSSProperties, ReactNode } from 'react'
import {
  ACCENTS,
  BACKGROUNDS,
  isDefaultSettings,
  SCALES,
  type AccentKey,
  type BackgroundKey,
  type ScaleKey,
} from '@/lib/settings'
import type { ThemeMode } from '@/lib/theme'
import { useDesktopMode } from './desktopMode'
import { useSettings } from './settingsStore'

/** Một dòng cài đặt: nhãn (+ gợi ý) và nút điều khiển */
function Row({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <div className="fh-st-row">
      <span className="fh-st-label">
        <b>{title}</b>
        {hint && <span>{hint}</span>}
      </span>
      {children}
    </div>
  )
}

/** Hình thu nhỏ của từng kiểu nền (vẽ tay đơn giản, không phải ảnh chụp) */
function BgPreview({ kind }: { kind: BackgroundKey }) {
  return (
    <svg className={`fh-st-bg-prev is-${kind}`} viewBox="0 0 96 48" aria-hidden="true" focusable="false">
      {kind === 'grid' &&
        [12, 24, 36, 48, 60, 72, 84].map((x) => <path key={`v${x}`} className="g" d={`M${x} 0 V48`} />)}
      {kind === 'grid' && [12, 24, 36].map((y) => <path key={`h${y}`} className="g" d={`M0 ${y} H96`} />)}
      {kind === 'dots' &&
        Array.from({ length: 24 }, (_, i) => (
          <circle key={i} cx={8 + (i % 8) * 11.5} cy={8 + Math.floor(i / 8) * 16} r="1.1" />
        ))}
    </svg>
  )
}

export default function SettingsDrawer({ mobile }: { mobile: boolean }) {
  const {
    settings: s,
    update,
    reset,
    themeMode,
    setThemeMode,
    theme,
    drawerOpen,
    setDrawerOpen,
  } = useSettings()
  const desktop = useDesktopMode()
  const isDefault = isDefaultSettings(s) && themeMode === 'system'

  return (
    <Drawer
      title="Cài đặt"
      open={drawerOpen}
      onClose={() => setDrawerOpen(false)}
      placement={mobile ? 'bottom' : 'right'}
      width={mobile ? '100%' : 400}
      height={mobile ? '86%' : undefined}
      className="fh-st-drawer"
      footer={
        <div className="fh-st-foot">
          <span className="fh-muted">Lưu trên máy này · áp dụng ngay</span>
          <Button icon={<ReloadOutlined />} disabled={isDefault} onClick={reset}>
            Khôi phục mặc định
          </Button>
        </div>
      }
    >
      <section className="fh-st-sec">
        <h4>Giao diện</h4>
        <Row title="Chế độ">
          <Segmented<ThemeMode>
            block
            value={themeMode}
            onChange={setThemeMode}
            // điện thoại: bỏ icon để "Theo máy" không bị cắt chữ
            options={[
              { value: 'light', label: 'Sáng', icon: mobile ? undefined : <SunOutlined /> },
              { value: 'dark', label: 'Tối', icon: mobile ? undefined : <MoonOutlined /> },
              { value: 'system', label: 'Theo máy', icon: mobile ? undefined : <DesktopOutlined /> },
            ]}
          />
        </Row>
        <Row title="Màu nhấn" hint={`${ACCENTS[s.accent].label} — chấm, vòng tiến độ, quả cầu nhịp`}>
          <div className="fh-st-swatches" role="radiogroup" aria-label="Màu nhấn">
            {(Object.keys(ACCENTS) as AccentKey[]).map((k) => (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={s.accent === k}
                aria-label={ACCENTS[k].label}
                title={ACCENTS[k].label}
                className="fh-st-swatch"
                style={{ '--sw': theme === 'dark' ? ACCENTS[k].dark : ACCENTS[k].light } as CSSProperties}
                onClick={() => update({ accent: k })}
              >
                {s.accent === k && <CheckOutlined />}
              </button>
            ))}
          </div>
        </Row>
        {/* chỉ hiện trên điện thoại / máy tính bảng dọc, hoặc khi đang bật (để còn đường về) */}
        {desktop.available && (
          <Row title="Bố cục" hint="Trên điện thoại: xem bản máy tính thu nhỏ">
            <Segmented<'mobile' | 'desktop'>
              block
              value={desktop.on ? 'desktop' : 'mobile'}
              onChange={(v) => {
                if ((v === 'desktop') !== desktop.on) desktop.toggle()
              }}
              options={[
                { value: 'mobile', label: 'Điện thoại', icon: <MobileOutlined /> },
                { value: 'desktop', label: 'Máy tính', icon: <DesktopOutlined /> },
              ]}
            />
            {desktop.on && !desktop.applied && (
              <Alert
                type="info"
                showIcon
                message="Trình duyệt chưa nhận bản máy tính"
                description="Tải lại trang để thu nhỏ giao diện máy tính cho vừa màn hình."
                action={
                  <Button size="small" icon={<ReloadOutlined />} onClick={() => window.location.reload()}>
                    Tải lại
                  </Button>
                }
              />
            )}
          </Row>
        )}
      </section>

      <section className="fh-st-sec">
        <h4>Chữ</h4>
        <Row title="Cỡ chữ" hint="Phóng to / thu nhỏ toàn giao diện">
          <Segmented<ScaleKey>
            block
            value={s.scale}
            onChange={(scale) => update({ scale })}
            options={(Object.keys(SCALES) as ScaleKey[]).map((k) => ({ value: k, label: SCALES[k].label }))}
          />
        </Row>
      </section>

      <section className="fh-st-sec">
        <h4>Nền trang</h4>
        <div className="fh-st-bgs" role="radiogroup" aria-label="Nền trang">
          {(Object.keys(BACKGROUNDS) as BackgroundKey[]).map((k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={s.background === k}
              className="fh-st-bg"
              onClick={() => update({ background: k })}
            >
              <BgPreview kind={k} />
              <b>{BACKGROUNDS[k].label}</b>
              <span>{BACKGROUNDS[k].hint}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="fh-st-sec">
        <h4>Khi tập</h4>
        <Row title="Âm báo" hint="Tiếng tít khi đổi pha, chuông thiền (phím M ở trang Kegel)">
          <Switch checked={s.sound} onChange={(sound) => update({ sound })} aria-label="Âm báo" />
        </Row>
        <Row
          title="Giọng đọc tiếng Việt"
          hint="Kegel: đọc “Siết lại”, “Thả lỏng”… thay tiếng tít (cần bật Âm báo)"
        >
          <Switch
            checked={s.voice}
            disabled={!s.sound}
            onChange={(voice) => update({ voice })}
            aria-label="Giọng đọc tiếng Việt"
          />
        </Row>
        <Row title="Rung" hint="Rung nhẹ khi siết / hít vào (điện thoại có hỗ trợ)">
          <Switch checked={s.vibrate} onChange={(vibrate) => update({ vibrate })} aria-label="Rung" />
        </Row>
      </section>

      <section className="fh-st-sec">
        <h4>Hiệu ứng</h4>
        <Row title="Giảm chuyển động" hint="Quả cầu nhịp đổi cỡ ngay, chấm không thở">
          <Switch
            checked={s.reduceMotion}
            onChange={(reduceMotion) => update({ reduceMotion })}
            aria-label="Giảm chuyển động"
          />
        </Row>
      </section>
    </Drawer>
  )
}
