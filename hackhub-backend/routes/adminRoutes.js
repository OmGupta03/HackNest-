const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');
const {
  getAllUsers,
  updateUser,
  toggleBlockUser,
  resetUserPassword,
  deleteUser,
  getAllHackathonsAdmin,
  toggleTakedownHackathon,
  getAllTeamsAdmin,
  getAllSubmissionsAdmin,
  getAuditLogs,
  getAnalytics,
} = require('../controllers/adminController');

router.use(verifyToken, requireRole('admin')); // applies to every route below

router.get('/users', getAllUsers);
router.put('/users/:id', updateUser);
router.patch('/users/:id/block', toggleBlockUser);
router.post('/users/:id/reset-password', resetUserPassword);
router.delete('/users/:id', deleteUser);

router.get('/hackathons', getAllHackathonsAdmin);
router.patch('/hackathons/:id/takedown', toggleTakedownHackathon);
router.get('/teams', getAllTeamsAdmin);
router.get('/submissions', getAllSubmissionsAdmin);
router.get('/audit-logs', getAuditLogs);
router.get('/analytics', getAnalytics);

module.exports = router;
