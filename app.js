const express = require('express');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const WebSocket = require('ws');
const http = require('http'); // Thêm module http

const app = express();
const PORT = 3000;

// Khởi tạo HTTP server từ express
const server = http.createServer(app);

// Middleware
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public'))); // Serve static files from 'public'
app.use(express.static(path.join(__dirname, 'assets'))); // Serve static files from 'assets'
app.use(express.static(path.join(__dirname, 'images'))); // Serve static files from 'images'

// Initialize SQLite database
const dbPath = path.join(__dirname, 'database', 'scores.db');
const initDb = () => {
  if (!fs.existsSync(path.dirname(dbPath))) {
    fs.mkdirSync(path.dirname(dbPath));
  }
  const db = new sqlite3.Database(dbPath);
  db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      judge_name TEXT NOT NULL,
      color TEXT NOT NULL,
      round INTEGER NOT NULL
    )`);
  });
  db.close();
};

// Function to read IP address from file
const getIpAddressFromFile = (filePath = 'IPV4.txt') => {
  try {
    const ipAddress = fs.readFileSync(filePath, 'utf8').trim();
    return ipAddress;
  } catch (err) {
    console.error(`Error reading IP address from file: ${err}`);
    return 'localhost';
  }
};

// Selected images
let selectedImages = { blue: null, red: null };

// Route to update selected images
app.post('/update-display-image', (req, res) => {
  const { section, image } = req.body;
  if (section && image) {
    selectedImages[section] = image;
    res.sendStatus(200);
  } else {
    res.sendStatus(400);
  }
});

// Route to get selected images
app.get('/get-display-images', (req, res) => {
  res.json(selectedImages);
});

// Get the list of images
app.get('/images-list', (req, res) => {
  const imageDir = path.join(__dirname, 'images');
  fs.readdir(imageDir, (err, files) => {
    if (err) {
      return res.status(500).json({ error: 'Failed to load images' });
    }
    res.json(files.filter(file => /\.(jpg|jpeg|png|gif)$/i.test(file)));
  });
});

// Serve control display page
app.get('/control-display', async (req, res) => {
  if (req.query.format === 'json') {
    const db = new sqlite3.Database(dbPath);

    try {
      // Fetch distinct judges
      const rows = await new Promise((resolve, reject) => {
        db.all('SELECT DISTINCT judge_name FROM scores ORDER BY judge_name', [], (err, rows) => {
          if (err) {
            reject(err);
          } else {
            resolve(rows);
          }
        });
      });

      const judges = rows.map(row => row.judge_name);

      // Fetch scores for each round
      const rounds = await Promise.all(
        [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(round => {
          return new Promise((resolve, reject) => {
            db.all('SELECT judge_name, color FROM scores WHERE round = ?', [round], (err, rows) => {
              if (err) {
                reject(err);
              } else {
                const roundScores = {};
                judges.forEach(judge => roundScores[judge] = '');
                rows.forEach(row => roundScores[row.judge_name] = row.color);
                resolve(roundScores);
              }
            });
          });
        })
      );

      res.json({ judges, rounds });
    } catch (err) {
      console.error('Error fetching scores:', err);
      res.status(500).json({ message: 'Failed to retrieve scores.' });
    } finally {
      db.close();
    }
  } else {
    res.sendFile(path.join(__dirname, 'public', 'control_display.html'));
  }
});

// Route to serve the display scores page and fetch scores data
app.get('/display-scores', async (req, res) => {
  if (req.query.format === 'json') {
    const db = new sqlite3.Database(dbPath);

    try {
      // Fetch distinct judges
      const rows = await new Promise((resolve, reject) => {
        db.all('SELECT DISTINCT judge_name FROM scores ORDER BY judge_name', [], (err, rows) => {
          if (err) {
            reject(err);
          } else {
            resolve(rows);
          }
        });
      });

      const judges = rows.map(row => row.judge_name);

      // Fetch scores for each round
      const rounds = await Promise.all(
        [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(round => {
          return new Promise((resolve, reject) => {
            db.all('SELECT judge_name, color FROM scores WHERE round = ?', [round], (err, rows) => {
              if (err) {
                reject(err);
              } else {
                const roundScores = {};
                judges.forEach(judge => roundScores[judge] = '');
                rows.forEach(row => roundScores[row.judge_name] = row.color);
                resolve(roundScores);
              }
            });
          });
        })
      );

      res.json({ judges, rounds });
    } catch (err) {
      console.error('Error fetching scores:', err);
      res.status(500).json({ message: 'Failed to retrieve scores.' });
    } finally {
      db.close();
    }
  } else {
    res.sendFile(path.join(__dirname, 'public', 'display_scores.html'));
  }
});

// NEW: Route to get submitted rounds for a specific judge
app.get('/get-submitted-rounds', (req, res) => {
  const judgeName = req.query.judgeName;
  if (!judgeName) {
    return res.status(400).json({ message: 'Missing judgeName parameter' });
  }
  const db = new sqlite3.Database(dbPath);
  // Assuming that if color is not an empty string then it has been submitted
  db.all('SELECT round FROM scores WHERE judge_name = ? AND color != ""', [judgeName], (err, rows) => {
    if (err) {
      db.close();
      return res.status(500).json({ message: `Error retrieving rounds: ${err.message}` });
    }
    const rounds = rows.map(row => row.round);
    db.close();
    return res.json(rounds);
  });
});

// Route to submit score
app.post('/submit-score', (req, res) => {
  const { judgeName, color, round } = req.body;

  const validColors = ['red', 'blue', 'white'];
  if (!color || !validColors.includes(color.toLowerCase())) {
    return res.status(400).json({ message: 'Please select result'});
  }

  const db = new sqlite3.Database(dbPath);

  // Kiểm tra nếu judgeName và round đã được submit
  db.get('SELECT * FROM scores WHERE judge_name = ? AND round = ?', [judgeName, round], (err, row) => {
    if (err) {
      db.close();
      return res.status(500).json({ message: `Error checking database: ${err.message}` });
    }

    if (row) {
      // Nếu đã tồn tại judgeName và round, kiểm tra giá trị color
      if (row.color && validColors.includes(row.color.toLowerCase())) {
        db.close();
        return res.status(400).json({ message: 'You has already been submitted.' });
      }

      // Nếu color là null hoặc trống, cho phép cập nhật
      db.run(
        'UPDATE scores SET color = ? WHERE judge_name = ? AND round = ?',
        [color.toLowerCase(), judgeName, round],
        (err) => {
          if (err) {
            db.close();
            return res.status(500).json({ message: `Failed to update score: ${err.message}` });
          }
          db.close();
          return res.status(200).json({ message: 'Score updated successfully.' });
        }
      );
    } else {
      // Nếu chưa tồn tại, thêm mới
      db.run(
        'INSERT INTO scores (judge_name, color, round) VALUES (?, ?, ?)',
        [judgeName, color.toLowerCase(), parseInt(round)],
        (err) => {
          if (err) {
            db.close();
            return res.status(500).json({ message: `Failed to submit score: ${err.message}` });
          }
          db.close();
          return res.status(200).json({ message: 'Score submitted successfully.' });
        }
      );
    }
  });
});

// Route to reset scores
app.post('/reset-scores', (req, res) => {
  const db = new sqlite3.Database(dbPath);
  db.run('DELETE FROM scores', (err) => {
    if (err) {
      res.status(500).json({ message: 'Failed to reset scores.' });
    } else {
      res.status(200).json({ message: 'Scores reset successfully.' });
    }
  });
  db.close();
});

// Route to reset just colors, keeping the scores and judges intact
// Route to reset colors, with option to reset specific round or all rounds
app.post('/reset-colors', (req, res) => {
  const { round } = req.body;

  const db = new sqlite3.Database(dbPath);

  // Nếu round được cung cấp, reset chỉ round đó
  if (round !== undefined && round !== null) {
    db.run('UPDATE scores SET color = "" WHERE round = ?', [parseInt(round)], (err) => {
      if (err) {
        db.close();
        return res.status(500).json({ message: `Failed to reset colors for round ${round}: ${err.message}` });
      }
      db.close();
      return res.status(200).json({ message: `Colors reset successfully for round ${round}.` });
    });
  } else {
    // Nếu không cung cấp round, reset tất cả rounds
    db.run('UPDATE scores SET color = ""', (err) => {
      if (err) {
        db.close();
        return res.status(500).json({ message: `Failed to reset colors for all rounds: ${err.message}` });
      }
      db.close();
      return res.status(200).json({ message: 'Colors reset successfully for all rounds.' });
    });
  }
});

// Cấu hình Multer để lưu ảnh
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, './uploads');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// Tạo WebSocket Server
const wss = new WebSocket.Server({ noServer: true });

wss.on('connection', ws => {
  console.log('Client connected');
  
  ws.on('message', message => {
    // Kiểm tra xem dữ liệu có phải là Buffer không
    if (Buffer.isBuffer(message)) {
      // Chuyển Buffer thành chuỗi
      message = message.toString();
    }
    
    console.log('Received message:', message);
    
    // Kiểm tra nếu message là một chuỗi hợp lệ và có đúng định dạng (dùng dấu '|' để phân tách)
    if (typeof message === 'string' && message.includes('|')) {
      const [imageLink1, imageLink2, message1, message2] = message.split('|');
      
      // Phát lại tin nhắn cho tất cả các client khác
      wss.clients.forEach(client => {
        if (client !== ws && client.readyState === WebSocket.OPEN) {
          // Gửi lại cả ảnh và tin nhắn cho các client khác
          client.send(`${imageLink1}|${imageLink2}|${message1}|${message2}`);
        }
      });
    } else {
      console.error('Received invalid message format:', message);
    }
  });
});

// Thiết lập server Express và WebSocket
app.use('/uploads', express.static('uploads'));  // Cho phép truy cập ảnh từ thư mục 'uploads'

app.post('/upload', upload.array('images', 2), (req, res) => {
  const imagePaths = req.files.map(file => `/uploads/${file.filename}`);
  console.log('Images uploaded:', imagePaths);
  
  // Gửi đường dẫn ảnh qua WebSocket tới các client đang kết nối
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(imagePaths));  // Gửi mảng đường dẫn ảnh
    }
  });
  
  res.json([{ path: imagePaths[0] }, { path: imagePaths[1] }]);
});

// Thiết lập WebSocket upgrade cho server
server.on('upgrade', (request, socket, head) => {
  wss.handleUpgrade(request, socket, head, ws => {
    wss.emit('connection', ws, request);
  });
});

// Start server
initDb();
const ipAddress = getIpAddressFromFile();
server.listen(PORT, () => {
  console.log(`Server is running on http://${ipAddress}:${PORT}`);
});
