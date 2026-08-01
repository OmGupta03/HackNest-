const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');
const {
  getOrganizerStats,
  updateHackathonStatus,
  bulkUpdateRegistrations,
  exportRegistrationsCsv,
  publishWinners,
} = require('../controllers/organizerController');

router.use(verifyToken, requireRole('organizer', 'admin'));

router.get('/stats', getOrganizerStats);
router.patch('/hackathons/:id/status', updateHackathonStatus);
router.post('/registrations/bulk-status', bulkUpdateRegistrations);
router.get('/registrations/export/:hackathonId', exportRegistrationsCsv);
router.post('/hackathons/:id/winners', publishWinners);

module.exports = router;
