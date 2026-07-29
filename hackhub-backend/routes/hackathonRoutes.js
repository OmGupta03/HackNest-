const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');
const { upload, setUploadFolder } = require('../middleware/uploadMiddleware');
const {
  createHackathon,
  getHackathons,
  getOrganizerHackathons,
  getHackathonById,
  updateHackathon,
  deleteHackathon,
  toggleRegistration,
  assignJudges,
  publishResults,
} = require('../controllers/hackathonController');

router.get('/', getHackathons); // public
router.get('/organizer/my', verifyToken, requireRole('organizer', 'admin'), getOrganizerHackathons);
router.get('/:id', getHackathonById); // public

router.post(
  '/',
  verifyToken,
  requireRole('organizer', 'admin'),
  setUploadFolder('banners'),
  upload.single('bannerImage'),
  createHackathon
);

router.put(
  '/:id',
  verifyToken,
  requireRole('organizer', 'admin'),
  setUploadFolder('banners'),
  upload.single('bannerImage'),
  updateHackathon
);

router.delete('/:id', verifyToken, requireRole('organizer', 'admin'), deleteHackathon);
router.patch('/:id/registration', verifyToken, requireRole('organizer', 'admin'), toggleRegistration);
router.patch('/:id/assign-judges', verifyToken, requireRole('organizer', 'admin'), assignJudges);
router.patch('/:id/publish-results', verifyToken, requireRole('organizer', 'admin'), publishResults);

module.exports = router;
