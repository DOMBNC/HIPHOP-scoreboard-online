const path = require('path');
const fs = require('fs');
const { getWss } = require('../services/websocketService');

let selectedImages = { blue: null, red: null };

const serverControlDisplayPage = (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'control_display.html'));
};

const serverDisplayScoresPage = (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'display_scores.html'));
};

const getImagesList = (req, res) => {
    // Path updated: Thư mục images giờ nằm trong public
    const imageDir = path.join(__dirname, '..', 'public', 'images');
    fs.readdir(imageDir, (err, files) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to load images' });
        }
        const imageFiles = files.filter(file => /\.(jpg|jpeg|png|gif)$/i.test(file));
        res.json(imageFiles);
    });
};

const updateDisplayImage = (req, res) => {
    const { section, image } = req.body;
    if (section && image && (section === 'blue' || section === 'red')) {
        selectedImages[section] = image;
        const wss = getWss();
        wss.clients.forEach(client => {
            if (client.readyState === require('ws').OPEN) {
                client.send(JSON.stringify({ type: 'image_update', data: selectedImages }));
            }
        });
        res.sendStatus(200);
    } else {
        res.sendStatus(400);
    }
};

const getDisplayImages = (req, res) => {
    res.json(selectedImages);
};

const uploadImages = (req, res) => {
    if (!req.files || req.files.length === 0) {
        return res.status(400).json({ error: 'No files uploaded.' });
    }
    // Đường dẫn trả về cho client vẫn là /uploads/filename.ext
    const imagePaths = req.files.map(file => `/uploads/${file.filename}`);
    console.log('Images uploaded:', imagePaths);

    const wss = getWss();
    wss.clients.forEach(client => {
        if (client.readyState === require('ws').OPEN) {
            client.send(JSON.stringify({ type: 'upload', paths: imagePaths }));
        }
    });
    res.json(imagePaths.map(p => ({ path: p })));
};


module.exports = {
    serverControlDisplayPage,
    serverDisplayScoresPage,
    updateDisplayImage,
    getDisplayImages,
    getImagesList,
    uploadImages
};