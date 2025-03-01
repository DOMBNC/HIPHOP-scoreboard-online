@echo off

REM Chạy script Python để lấy địa chỉ IPv4
start /b python get_ipv4.py

REM Chạy lệnh npm start và lưu PID của server vào file server_pid.txt
start /B npm start
echo %ERRORLEVEL% > server_pid.txt

REM Chạy lệnh npm start
start /b npm start


REM Giữ cửa sổ cmd mở cho đến khi người dùng nhấn phím
pause
