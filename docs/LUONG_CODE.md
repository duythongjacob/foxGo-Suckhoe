# Luồng code — Fox.SứcKhỏe

> Khung chép từ **FoxGo Muse** (Muse vốn là khung của Mind đã rút gọn): Mind 1,7 MB mã nguồn, AppShell 30 KB gắn chặt
> các tính năng riêng nên gỡ ra tốn công hơn. Phần **Tập trung**, **nhạc thư giãn**, **âm báo** chép thẳng từ Mind.

## Khởi động
`index.html` (script đặt `data-theme`, `data-bg`, `--ui-scale`, `--app-accent`, viewport từ `fh.theme` / `fh.settings`
/ `fh.desktopMode` trước khi vẽ + màn tải chấm "thở") → `src/main.tsx` (font, CSS, service worker khi build)
→ `src/app/Root.tsx`:

```
SettingsProvider (cài đặt + sáng/tối) → ConfigProvider (màu, vi_VN)
└─ AntApp (message / modal theo theme) → MotionRoot
   └─ UserProvider   đăng nhập + nghe trực tiếp sessions / journal / goals 90 ngày (api.watch*)
      └─ Shell: TopBar · trang theo hash (useRoute, nạp lười) · BottomNav (điện thoại) · SettingsDrawer · FocusTimer
         · CalmHost / EyesHost — màn phủ Bình tĩnh (calmStore) / Nghỉ mắt (eyesStore, PRD-004)
```

Nghỉ mắt: `openEyes()` (thẻ Hôm nay, thẻ pha nghỉ Tập trung, lời nhắc của FocusTimer) → `EyesHost` nạp lười
`EyeBreakOverlay` → máy nhịp chạy `EYE_QUICK` / `EYE_LONG` → ≥ 15 giây `logEyeBreak()` vào `fh.eyes.log` (chỉ trên máy).

## Nguồn dữ liệu
- `src/data/index.ts` chọn `api` theo `VITE_BACKEND`: `firebase` (`.env.firebase.local`, `npm run dev` / build) hoặc
  `demo` (`.env.test`, `npm run dev:test` — người dùng giả "Thử Nghiệm An", 21 ngày dữ liệu mẫu, lưu `fh.demo`).
- Firestore (luật `app/firestore.rules`, chỉ chủ tài khoản):
  `users/{uid}/sessions/{id}` · `users/{uid}/journal/{yyyy-mm-dd}` · `users/{uid}/settings/main` (`goals`).
  Cache offline IndexedDB (`persistentLocalCache`).
- Trên máy: `fh.settings` (giao diện + âm báo + rung), `fh.theme`, `fh.ambient`, `fh.focus.*`, `fh.pending` (phiên tập
  khi chưa đăng nhập → đẩy lên sau khi đăng nhập), `fh.goals` (mục tiêu khi chưa đăng nhập). IndexedDB `fh-music`:
  handle thư mục nhạc (không chép file).

## Trang (hash route — `src/lib/route.ts`)
| Hash | Trang | Dữ liệu |
|---|---|---|
| `#/` | `features/home/HomePage.tsx` | byDay, goals, streak, journal (UserProvider) |
| `#/kegel` | `features/kegel/KegelPage.tsx` | `lib/exercises.ts` KEGEL + phiên `kegel` |
| `#/tho` | `features/breath/BreathPage.tsx` | BREATHS + phiên `breath` / `meditate` |
| `#/tap-trung` | `features/focus/FocusPage.tsx` | `fh.focus.*` + phiên `focus` |
| `#/nhat-ky` | `features/journal/JournalPage.tsx` | journal |
| `#/lich-su` | `features/history/HistoryPage.tsx` | sessions 90 ngày |

## Một phiên tập (Kegel / thở / thiền)
1. Trang gọi `useRhythm(program, { onPhase, onDone })` (`src/app/useRhythm.ts`): đếm `performance.now()`, trạng thái
   tính bằng `stateAt()` (`src/lib/rhythm.ts`) → không trôi khi tab chạy nền. Wake Lock giữ màn hình sáng.
2. Đổi pha → `onPhase`: tít (`app/chime.ts`) hoặc giọng đọc ở Kegel (`app/voice.ts`), rung, chuông thiền (nhạc tự nhỏ lại — `ambient.duck`).
3. Xong → `addSession({ done: true })`; làm lại / đổi bài / rời trang giữa chừng → `addSession({ done: false })`.
   `UserProvider.addSession` bỏ phiên < 30 giây, gán `id` + `date`, ghi Firestore (hoặc `fh.pending`).
4. `totalsByDay` / `streak` (`src/lib/sessions.ts`) tính lại từ danh sách phiên → Hôm nay, biểu đồ cập nhật ngay.

## Phụ thuộc
`app/` → `features/` → `components/`, `data/` → `lib/` (không ngược lại). `shared/foxgo/` là bản chép, chỉ được import.
