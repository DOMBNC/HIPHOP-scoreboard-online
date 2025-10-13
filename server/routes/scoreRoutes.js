const express = require('express');
const router = express.Router();
const scoreController = require('../controllers/scoreController');
const upload = require('../middleware/uploadMiddleware');

// API routes
router.get('/scores-data', scoreController.getScoresForDisplay);
router.get('/get-submitted-rounds', scoreController.getSubmittedRounds);
router.post('/submit-score', scoreController.submitScore);
router.post('/reset-scores', scoreController.resetScores);
router.post('/reset-colors', scoreController.resetColors);
router.get('/contestants', scoreController.getAllContestants);
router.post('/contestant', upload.single('image'), scoreController.addContestant);
router.put('/contestant', scoreController.updateContestant);
router.delete('/contestant/:name', scoreController.deleteContestant);

module.exports = router;