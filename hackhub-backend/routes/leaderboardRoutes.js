const express = require('express');
const router = express.Router();
const { getLeaderboard } = require('../controllers/leaderboardController');

router.get('/:hackathonId', getLeaderboard); // public — no auth needed to view results

module.exports = router;
