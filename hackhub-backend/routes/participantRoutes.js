const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');
const {
  getParticipantDashboardData,
  getCertificateData,
} = require('../controllers/participantController');

router.use(verifyToken, requireRole('participant'));

router.get('/dashboard', getParticipantDashboardData);
router.get('/certificate/:hackathonId', getCertificateData);

module.exports = router;
