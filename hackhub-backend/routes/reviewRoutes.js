const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');
const {
  getAssignedSubmissions, submitReview, getReviewsForSubmission, publishJudgeWinners,
} = require('../controllers/reviewController');

router.get('/assigned', verifyToken, requireRole('judge'), getAssignedSubmissions);
router.post('/', verifyToken, requireRole('judge'), submitReview);
router.post('/hackathon/:id/winners', verifyToken, requireRole('judge', 'organizer', 'admin'), publishJudgeWinners);
router.get('/submission/:submissionId', verifyToken, requireRole('organizer', 'admin'), getReviewsForSubmission);

module.exports = router;
