const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');
const {
  searchTeams,
  createTeam,
  inviteMember,
  acceptInvite,
  removeMember,
  leaveTeam,
  transferLeadership,
  deleteTeam,
  getTeamsByHackathon,
  getMyTeamForHackathon,
} = require('../controllers/teamController');

router.get('/', verifyToken, requireRole('organizer', 'admin'), searchTeams);
router.get('/my/:hackathonId', verifyToken, requireRole('participant'), getMyTeamForHackathon);

router.post('/', verifyToken, requireRole('participant'), createTeam);
router.post('/:id/invite', verifyToken, requireRole('participant'), inviteMember);
router.post('/:id/accept-invite', verifyToken, requireRole('participant'), acceptInvite);
router.delete('/:id/members/:memberId', verifyToken, requireRole('participant'), removeMember);
router.patch('/:id/leave', verifyToken, requireRole('participant'), leaveTeam);
router.patch('/:id/transfer-leadership', verifyToken, requireRole('participant'), transferLeadership);
router.delete('/:id', verifyToken, requireRole('participant'), deleteTeam);

router.get('/hackathon/:hackathonId', verifyToken, requireRole('organizer', 'admin'), getTeamsByHackathon);

module.exports = router;
