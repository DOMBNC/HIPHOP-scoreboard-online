' Tắt thông báo lỗi nếu có
On Error Resume Next

' Tạo đối tượng Shell để chạy lệnh
Set WshShell = CreateObject("WScript.Shell")

' Lấy đường dẫn của thư mục chứa file VBS này (tức là thư mục 'scripts')
scriptPath = CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName)

' Lùi lại một cấp để về thư mục gốc của dự án
projectRoot = CreateObject("Scripting.FileSystemObject").GetParentFolderName(scriptPath)

' Tạo chuỗi lệnh để thực thi
' cmd /c: Mở cmd, chạy các lệnh nối với nhau bằng '&&' rồi tự động đóng
' cd /d "...": Chuyển đến thư mục gốc của dự án
' &&: Nếu lệnh trước thành công thì mới chạy lệnh tiếp theo
' Giả sử file get_ipv4.py nằm trong thư mục python_app
command = "cmd /c ""cd /d " & projectRoot & _
          " && start /b python python_app\get_ipv4.py" & _
          " && start /b npm run start"""

' Chạy chuỗi lệnh trong một cửa sổ ẩn (tham số 0) và không đợi nó chạy xong (tham số false)
WshShell.Run command, 1, false

' Giải phóng đối tượng
Set WshShell = Nothing