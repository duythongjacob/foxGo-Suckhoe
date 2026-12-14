@echo off
REM Fox.SuKhoe - ban THAT tren may (Firebase foxgo-suckhoe, dang nhap Google): http://localhost:5177
cd /d "%~dp0app"
if not exist node_modules (
  echo Cai thu vien lan dau...
  call npm install
)
call npm run dev -- --open
if errorlevel 1 (
  echo.
  echo Loi khi chay. Neu bao "Port ... is already in use": cong dang bi ban cu chiem.
  echo Dong cua so cmd cu dang chay app, hoac tat tien trinh node.exe trong Task Manager, roi chay lai.
  pause
)
