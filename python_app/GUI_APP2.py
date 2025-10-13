import tkinter as tk
from tkinter import messagebox, filedialog
from PIL import Image, ImageTk
import subprocess
import os
import psutil
import webbrowser
import socket
import qrcode
import sys
import shutil

def resource_path(relative_path):
    try:
        base_path = sys._MEIPASS
    except Exception:
        base_path = os.path.abspath(".")

    return os.path.join(base_path, relative_path)

def get_ipv4_address():
    hostname = socket.gethostname()
    ip_address = socket.gethostbyname(hostname)
    return ip_address

def save_ipv4_to_file(file_path='IPV4.txt'):
    ip_address = get_ipv4_address()
    with open(file_path, 'w') as file:
        file.write(f"{ip_address}\n")
    print(f"IPv4 address has been saved to {file_path}")

def create_qr_code(ip_address, output_file='QR.png'):
    url = f'http://{ip_address}:3000'
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_L,
        box_size=10,
        border=4,
    )
    qr.add_data(url)
    qr.make(fit=True)

    img = qr.make_image(fill='black', back_color='white')
    img.save(output_file)
    print(f"QR code saved as {output_file} with URL: {url}")

def open_image(image_path='QR.png'):
    webbrowser.open(image_path)

class SplitColorButton(tk.Canvas):
    def __init__(self, parent, text_left, text_right, command_left=None, command_right=None, **kwargs):
        super().__init__(parent, width=400, height=100, bd=0, highlightthickness=0, **kwargs)
        self.command_left = command_left
        self.command_right = command_right

        # Define button colors and text positions
        self.left_color = '#4CAF50'
        self.right_color = '#F44336'
        self.left_text_position = (100, 50)
        self.right_text_position = (300, 50)

        # Draw rounded rectangles
        self.left_rect = self.create_rounded_rectangle(0, 0, 200, 100, radius=20, fill=self.left_color, outline='#000000')
        self.right_rect = self.create_rounded_rectangle(200, 0, 400, 100, radius=20, fill=self.right_color, outline='#000000')

        # Draw text on rectangles
        self.create_text(*self.left_text_position, text=text_left, font=("Mighty", 16, "bold"), fill='white')
        self.create_text(*self.right_text_position, text=text_right, font=("Mighty", 16, "bold"), fill='white')

        self.bind("<Button-1>", self._on_click)

    def create_rounded_rectangle(self, x1, y1, x2, y2, radius=20, **kwargs):
        points = [x1+radius, y1,
                  x1+radius, y1,
                  x2-radius, y1,
                  x2-radius, y1,
                  x2, y1,
                  x2, y1+radius,
                  x2, y1+radius,
                  x2, y2-radius,
                  x2, y2-radius,
                  x2, y2,
                  x2-radius, y2,
                  x2-radius, y2,
                  x1+radius, y2,
                  x1+radius, y2,
                  x1, y2,
                  x1, y2-radius,
                  x1, y2-radius,
                  x1, y1+radius,
                  x1, y1+radius,
                  x1, y1]
        return self.create_polygon(points, **kwargs, smooth=True)

    def _on_click(self, event):
        x = event.x
        if x < 200 and self.command_left:
            self.command_left()
        elif x >= 200 and self.command_right:
            self.command_right()

class ServerApp:
    def __init__(self, root):
        self.root = root
        self.root.title("DORZ System")
        self.root.geometry("960x349")
        self.root.resizable(False, False)
        self.setup_ui()

    def setup_ui(self):
        script_dir = os.path.dirname(os.path.abspath(__file__))
        image_path = resource_path(os.path.join('assets', 'BR.jpg'))
        # Load and set background image
        self.bg_image = Image.open(image_path)
        self.bg_image = self.bg_image.resize((960, 349))
        self.bg_photo = ImageTk.PhotoImage(self.bg_image)

        self.bg_label = tk.Label(self.root, image=self.bg_photo)
        self.bg_label.place(relwidth=1, relheight=1)

        # Title label
        title_label = tk.Label(self.root, text="DORZ System", font=("Mighty", 24, "bold"), bg=self.root.cget('background'), fg='black')
        title_label.pack(pady=20)

        # Frame for buttons
        button_frame = tk.Frame(self.root, bg=self.root.cget('background'), bd=0)
        button_frame.place(relx=0.5, rely=0.5, anchor='center')

        # Split color button
        self.split_button = SplitColorButton(button_frame, text_left="Start Server", text_right="Shutdown Server", command_left=self.start_server, command_right=self.shutdown_server)
        self.split_button.pack(padx=10, pady=10)

        # Create QR button
        self.qr_button = tk.Button(button_frame, text="Create QR", font=("Mighty", 16, "bold"), command=self.create_qr)
        self.qr_button.pack(pady=10)

        # Change background button
        self.change_bg_button = tk.Button(button_frame, text="Change Background", font=("Mighty", 16, "bold"), command=self.change_background)
        self.change_bg_button.pack(pady=10)

        # Check Node.js button
        self.check_node_button = tk.Button(button_frame, text="Check Node.js", font=("Mighty", 16, "bold"), command=self.check_node)
        self.check_node_button.pack(pady=10)

    def start_server(self):
        try:
            save_ipv4_to_file()  # Save the IP address to the file before starting the server

            script_dir = os.path.dirname(os.path.abspath(__file__))
            script_path = resource_path(os.path.join('bundled_scripts', 'run_hidden.vbs'))

            # Gọi bằng wscript thay vì gọi trực tiếp file vbs
            subprocess.Popen(["wscript.exe", script_path], creationflags=subprocess.DETACHED_PROCESS)

            # Sau 1 giây thì check server
            self.root.after(1000, self.check_server_status)
        except Exception as e:
            messagebox.showerror("Error", f"Failed to start server: {e}")

    def check_server_status(self):
        try:
            with open('IPV4.txt', 'r') as file:
                ip_address = file.read().strip()
            port = 3000
            # Show a message with a link to the server
            if messagebox.askyesno("Server Running", f"Server is running at http://{ip_address}:{port}\n\nDo you want to open it in your browser?"):
                webbrowser.open(f"http://{ip_address}:{port}/display-scores")
                webbrowser.open(f"http://{ip_address}:{port}/control-display")
        except Exception as e:
            messagebox.showerror("Error", f"Failed to read IP address: {e}")

    def shutdown_server(self):
        try:
             # Xóa và tái tạo thư mục uploads
            self.clean_and_reset_uploads_folder()
            # Dừng các tiến trình liên quan
            for proc in psutil.process_iter(['pid', 'name']):
                if proc.info['name'] in ['node.exe', 'cmd.exe', 'python.exe']:
                   proc.terminate()
            messagebox.showinfo("Shutdown", "Server stopped and uploads folder reset.")
        except Exception as e:
            messagebox.showerror("Error", f"Shutdown failed: {e}")  

    def clean_and_reset_uploads_folder(self):
        uploads_dir = "uploads"
        if os.path.exists(uploads_dir):
            # Xóa toàn bộ thư mục và nội dung bên trong
            shutil.rmtree(uploads_dir)
        # Tạo lại thư mục rỗng
        os.makedirs(uploads_dir)

    def create_qr(self):
        try:
            with open('IPV4.txt', 'r') as file:
                ip = file.read().strip()
            create_qr_code(ip)
            open_image()
        except Exception as e:
            messagebox.showerror("Error", f"Failed to create QR: {e}")

    def change_background(self):
        file_path = filedialog.askopenfilename(filetypes=[("Image Files", "*.jpg *.jpeg *.png *.bmp")])
        if file_path:
            dest_dir = 'assets'
            dest_file = os.path.join(dest_dir, 'dorz-session-keo.jpg') 
            if not os.path.exists(dest_dir):
                os.makedirs(dest_dir)
            shutil.copy(file_path, dest_file)
            self.update_background(dest_file)

    def update_background(self, image_path):
        self.bg_image = Image.open(image_path).resize((960, 349))
        self.bg_photo = ImageTk.PhotoImage(self.bg_image)
        self.bg_label.configure(image=self.bg_photo)
        self.bg_label.image = self.bg_photo

    def check_node(self):
        try:
            subprocess.run(['node', '-v'], check=True)
            messagebox.showinfo("Node.js", "Node.js is installed.")
        except FileNotFoundError:
            if messagebox.askyesno("Node.js", "Node.js is not installed. Would you like to download it from the official website?"):
                # Open the official Node.js download page in a browser
                webbrowser.open("https://nodejs.org/en/")

if __name__ == "__main__":
    root = tk.Tk()
    app = ServerApp(root)
    root.mainloop()
