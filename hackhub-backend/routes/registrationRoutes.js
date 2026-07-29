const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');
const {
  registerTeam, cancelRegistration, getRegistrationsForHackathon, updateRegistrationStatus, getMyRegistration,
} = require('../controllers/registrationController');

router.post('/', verifyToken, requireRole('participant'), registerTeam);
router.get('/my/:hackathonId', verifyToken, requireRole('participant'), getMyRegistration);
router.patch('/:id/cancel', verifyToken, requireRole('participant'), cancelRegistration);
router.get('/hackathon/:hackathonId', verifyToken, requireRole('organizer', 'admin'), getRegistrationsForHackathon);
router.patch('/:id/status', verifyToken, requireRole('organizer', 'admin'), updateRegistrationStatus);

module.exports = router;
