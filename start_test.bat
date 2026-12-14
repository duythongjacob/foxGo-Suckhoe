@echo off
REM Fox.SuKhoe - MOI TRUONG TEST: nguoi dung GIA, du lieu trong trinh duyet, http://localhost:5178
REM Khong dung toi Firebase. iTunes van goi that. Chay song song duoc voi start_app.bat.
cd /d "%~dp0app"
if not exist node_modules (
  echo Cai thu vien lan dau...
  call npm install
)
call npm run dev:test -- --open
if errorlevel 1 (
  echo.
  echo Loi khi chay. Neu bao "Port ... is already in use": cong dang bi ban cu chiem.
  echo Dong cua so cmd cu dang chay app, hoac tat tien trinh node.exe trong Task Manager, roi chay lai.
  pause
)
