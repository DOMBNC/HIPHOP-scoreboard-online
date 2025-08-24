// server.js (ở thư mục gốc)
const http = require('http');
const path = require('path');
const app = require('./server/app'); // <-- Import app từ thư mục server
const { initializeWebSocket } = require('./server/services/websocketService');
const { getIpAddressFromFile } = require('./server/utils/fileUtils');
const { initDb } = require('./server/config/database');

const PORT = 3000;

// Tạo server từ Express app
const server = http.createServer(app);

// Khởi tạo cơ sở dữ liệu
initDb();

// Khởi tạo WebSocket và gắn vào server
initializeWebSocket(server);

// Lấy địa chỉ IP và khởi động server
const ipAddress = getIpAddressFromFile(path.join(__dirname, 'IPV4.txt'));
server.listen(PORT, () => {
    console.log(`Server is running on http://${ipAddress}:${PORT}`);
    console.log(`Control panel: http://${ipAddress}:${PORT}/control-display`);
    console.log(`Score display: http://${ipAddress}:${PORT}/display-scores`);
});