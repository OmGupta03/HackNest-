const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');
const { upload, setUploadFolder } = require('../middleware/uploadMiddleware');
const { getMyProfile, updateMyProfile, getJudgesList, createJudge } = require('../controllers/userController');

router.get('/me', verifyToken, getMyProfile);
router.put(
  '/me',
  verifyToken,
  setUploadFolder('profile-pictures'),
  upload.single('profilePicture'),
  updateMyProfile
);

router.get('/judges', verifyToken, requireRole('organizer', 'admin'), getJudgesList);
router.post('/judges', verifyToken, requireRole('organizer', 'admin'), createJudge);

module.exports = router;
