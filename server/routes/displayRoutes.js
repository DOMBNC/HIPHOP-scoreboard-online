const express = require('express');
const router = express.Router();
const displayController = require('../controllers/displayController');
const upload = require('../middleware/uploadMiddleware');

// API routes for display and images
router.post('/update-display-image', displayController.updateDisplayImage);
router.get('/get-display-images', displayController.getDisplayImages);
router.get('/images-list', displayController.getImagesList);
router.post('/upload', upload.array('images', 2), displayController.uploadImages);

module.exports = router;