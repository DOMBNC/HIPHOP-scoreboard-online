const WebSocket = require('ws');

let wss;

const initializeWebSocket = (server) => {
    wss = new WebSocket.Server({ noServer: true });

    wss.on('connection', ws => {
        console.log('Client connected via WebSocket');

        ws.on('message', message => {
            // Đảm bảo message là string
            const messageString = Buffer.isBuffer(message) ? message.toString() : message;
            console.log('Received WS message:', messageString);

            // Phát lại tin nhắn cho tất cả các client khác
            wss.clients.forEach(client => {
                if (client !== ws && client.readyState === WebSocket.OPEN) {
                    client.send(messageString);
                }
            });
        });

        ws.on('close', (code, reason) => {
            const reasonString = reason?.toString() || "No reason";
            console.log(`Client disconnected. Code: ${code}, Reason: ${reasonString}`);
        });

        ws.on('error', (error) => {
            console.error('WebSocket error on server:', error);
        });
    });

    server.on('upgrade', (request, socket, head) => {
        console.log('--- Server received a WebSocket upgrade request! ---');
        wss.handleUpgrade(request, socket, head, ws => {
            wss.emit('connection', ws, request);
        });
    });
};

const getWss = () => {
    if (!wss) {
        throw new Error("WebSocket Server not initialized!");
    }
    return wss;
};

module.exports = { initializeWebSocket, getWss };