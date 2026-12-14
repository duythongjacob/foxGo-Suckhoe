/**
 * Nút tai nghe trên thanh trên (mọi trang) + bảng nhạc thư giãn: bật/tắt, chọn âm tự tạo, âm lượng, hẹn giờ tắt, nhạc
 * trên máy (nhiều file / cả thư mục → danh sách phát). Chép từ FoxGo Mind `AmbientButton`, thêm danh sách phát.
 * Máy phát: app/ambient.ts (phát tiếp khi chuyển trang). Tài liệu: docs/features/nhac-thu-gian.md.
 */
import {
  CaretRightOutlined,
  CustomerServiceOutlined,
  FileAddOutlined,
  FolderOpenOutlined,
  PauseOutlined,
  StepBackwardOutlined,
  StepForwardOutlined,
} from '@ant-design/icons'
import { Button, Popover, Segmented, Slider, Tooltip } from 'antd'
import { useEffect, useRef, useState } from 'react'
import { mmss, PLAY_MODES, remainingSec, SOUNDS, TIMER_OPTIONS, type PlayMode, type SoundId } from '@/lib/ambient'
import { ambient, canRememberFolder, useAmbient } from './ambient'

/** Đếm ngược hẹn giờ (cập nhật mỗi giây khi đang mở bảng). */
function useCountdown(endsAt: number | null) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (endsAt === null) return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [endsAt])
  return remainingSec(endsAt, now)
}

/** Phần "Nhạc của bạn": nút chọn, danh sách bài, cách phát */
function MyMusic() {
  const a = useAmbient()
  const files = useRef<HTMLInputElement>(null)
  const folder = useRef<HTMLInputElement>(null)
  const remember = canRememberFolder()
  const needsPermission = a.folderName && !a.tracks.length

  return (
    <div className="fh-amb-mine">
      <div className="fh-amb-pick">
        <Button size="small" icon={<FileAddOutlined />} onClick={() => files.current?.click()}>
          Chọn file
        </Button>
        <Button
          size="small"
          icon={<FolderOpenOutlined />}
          onClick={() => (remember ? void ambient.pickFolder() : folder.current?.click())}
        >
          Chọn thư mục
        </Button>
        <input
          ref={files}
          type="file"
          accept="audio/*"
          multiple
          hidden
          onChange={(e) => {
            if (e.target.files?.length) ambient.useFiles(e.target.files)
            e.target.value = ''
          }}
        />
        {/* trình duyệt không có showDirectoryPicker (Firefox, điện thoại): chọn thư mục kiểu cũ, không nhớ được */}
        <input
          ref={folder}
          type="file"
          hidden
          {...({ webkitdirectory: '', directory: '' } as Record<string, string>)}
          onChange={(e) => {
            if (e.target.files?.length) ambient.useFiles(e.target.files)
            e.target.value = ''
          }}
        />
      </div>

      {needsPermission && (
        <p className="fh-small">
          Thư mục đã nhớ: <b>{a.folderName}</b> ·{' '}
          <a role="button" onClick={() => void ambient.reopenFolder()}>
            mở lại
          </a>{' '}
          ·{' '}
          <a role="button" onClick={() => ambient.forgetFolder()}>
            quên
          </a>
        </p>
      )}

      {a.fileError && (
        <p className="fh-small fh-warn">Không phát được — chọn file mp3 / m4a / ogg / wav khác.</p>
      )}

      {a.tracks.length > 0 && (
        <>
          <div className="fh-amb-now">
            <Tooltip title="Bài trước">
              <Button type="text" shape="circle" icon={<StepBackwardOutlined />} aria-label="Bài trước" onClick={() => ambient.prev()} />
            </Tooltip>
            <span className="fh-amb-title" title={a.tracks[a.current]}>
              {a.current >= 0 ? a.tracks[a.current] : 'Chưa phát'}
            </span>
            <Tooltip title="Bài sau">
              <Button type="text" shape="circle" icon={<StepForwardOutlined />} aria-label="Bài sau" onClick={() => ambient.next()} />
            </Tooltip>
          </div>
          <Segmented<PlayMode>
            size="small"
            block
            value={a.playMode}
            onChange={(v) => ambient.setPlayMode(v)}
            options={(Object.keys(PLAY_MODES) as PlayMode[]).map((k) => ({ value: k, label: PLAY_MODES[k] }))}
          />
          <ol className="fh-amb-list" aria-label={`Danh sách phát${a.folderName ? ` — ${a.folderName}` : ''}`}>
            {a.tracks.map((t, i) => (
              <li key={`${i}-${t}`}>
                <button
                  type="button"
                  className={i === a.current ? 'is-on' : undefined}
                  aria-current={i === a.current ? 'true' : undefined}
                  onClick={() => ambient.pick(i)}
                >
                  {t}
                </button>
              </li>
            ))}
          </ol>
          <p className="fh-small fh-muted">
            {a.tracks.length} bài{a.folderName ? ` · ${a.folderName}` : ''} · chỉ đọc trên máy này, không tải lên đâu
            {remember && a.folderName ? ' · lần sau mở lại không cần chọn' : ''}
          </p>
        </>
      )}
      {!a.tracks.length && !needsPermission && (
        <p className="fh-small fh-muted">
          Chọn nhiều file hoặc cả thư mục nhạc. File chỉ phát trong trình duyệt, không tải lên đâu.
        </p>
      )}
    </div>
  )
}

function Panel() {
  const a = useAmbient()
  const left = useCountdown(a.endsAt)
  return (
    <div className="fh-amb">
      <div className="fh-amb-head">
        <b>Nhạc thư giãn</b>
        <span className="fh-muted fh-small">phát tiếp khi chuyển trang</span>
      </div>
      <div className="fh-amb-sounds" role="radiogroup" aria-label="Chọn âm">
        {SOUNDS.map((s) => (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={a.sound === s.id}
            className={`fh-chip${a.sound === s.id ? ' is-on' : ''}`}
            title={s.desc}
            onClick={() => (s.id === 'file' ? ambient.play('file') : ambient.play(s.id as SoundId))}
          >
            {s.vi}
          </button>
        ))}
      </div>
      {a.sound === 'file' && <MyMusic />}
      <div className="fh-amb-row">
        <Button
          type="primary"
          shape="round"
          icon={a.playing ? <PauseOutlined /> : <CaretRightOutlined />}
          onClick={() => ambient.toggle()}
          disabled={a.sound === 'file' && !a.tracks.length}
        >
          {a.playing ? 'Tạm dừng' : 'Phát'}
        </Button>
        <Slider
          className="fh-amb-vol"
          min={0}
          max={100}
          value={a.volume}
          onChange={(v) => ambient.setVolume(v)}
          tooltip={{ formatter: (v) => `${v}%` }}
          aria-label="Âm lượng"
        />
      </div>
      <div className="fh-amb-row">
        <span className="fh-small">Tự tắt sau</span>
        <Segmented<number>
          size="small"
          value={a.timerMin}
          onChange={(v) => ambient.setTimer(v)}
          options={TIMER_OPTIONS.map((m) => ({ value: m, label: m ? `${m}′` : 'Không' }))}
        />
      </div>
      {left !== null && <p className="fh-muted fh-small">Còn {mmss(left)} sẽ tự tắt</p>}
    </div>
  )
}

/** Nút tai nghe trên thanh trên; 3 vạch nhảy khi đang phát */
export default function AmbientButton() {
  const a = useAmbient()
  return (
    <Popover arrow={false} content={<Panel />} trigger="click" placement="bottomRight">
      <button
        type="button"
        className={`fh-icon-btn fh-amb-btn${a.playing ? ' is-playing' : ''}`}
        aria-label={a.playing ? 'Nhạc thư giãn đang phát — mở điều khiển' : 'Mở nhạc thư giãn'}
      >
        <CustomerServiceOutlined />
        {a.playing && (
          <span className="fh-amb-eq" aria-hidden>
            <i />
            <i />
            <i />
          </span>
        )}
      </button>
    </Popover>
  )
}

/** Nút "Bật nhạc" gọn đặt cạnh đồng hồ thở / thiền */
export function AmbientInline() {
  const a = useAmbient()
  const name = a.sound === 'file' ? (a.tracks[a.current] ?? 'Nhạc của bạn') : SOUNDS.find((s) => s.id === a.sound)?.vi
  return (
    <Popover arrow={false} content={<Panel />} trigger="click" placement="top">
      <Button shape="round" icon={<CustomerServiceOutlined />} className={a.playing ? 'is-playing' : undefined}>
        {a.playing ? `Đang phát: ${name}` : 'Bật nhạc'}
      </Button>
    </Popover>
  )
}
