import sys
import os
import subprocess

def setup_lib_path(lib_path='lib'):
    # Thêm thư mục lib vào sys.path
    if os.path.exists(lib_path):
        sys.path.insert(0, lib_path)
    else:
        print(f"Thư mục {lib_path} không tồn tại.")
        sys.exit(1)

def install_libraries(lib_path='lib'):
    setup_lib_path(lib_path)
    try:
        # Cài đặt thư viện từ thư mục lib
        subprocess.check_call([sys.executable, "-m", "pip", "install", lib_path])
    except subprocess.CalledProcessError as e:
        print(f"Đã xảy ra lỗi khi cài đặt các thư viện: {e}")
        sys.exit(1)

if __name__ == "__main__":
    install_libraries()
    print("Các thư viện đã được cài đặt.")
