const express = require('express');
const router = express.Router();
const scoreRoutes = require('./scoreRoutes');
const displayRoutes = require('./displayRoutes');
const displayController = require('../controllers/displayController');

// API Routes
router.use('/api', scoreRoutes);
router.use('/api', displayRoutes);

// View Routes (serving HTML pages)
router.get('/control-display', displayController.serverControlDisplayPage);
router.get('/display-scores', displayController.serverDisplayScoresPage);


// Redirect root to a default page if you want
router.get('/', (req, res) => {
    res.redirect('/control-display');
});


module.exports = router;