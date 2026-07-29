const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/authMiddleware');
const requireRole = require('../middleware/roleMiddleware');
const { upload } = require('../middleware/uploadMiddleware');
const {
  searchSubmissions,
  createSubmission,
  updateSubmission,
  getSubmissionsByHackathon,
  getSubmissionById,
  updateSubmissionStatus,
  getMySubmission,
} = require('../controllers/submissionController');

const submissionFiles = upload.fields([
  { name: 'screenshots', maxCount: 5 },
  { name: 'presentationPdf', maxCount: 1 },
]);

router.get('/', verifyToken, requireRole('organizer', 'admin', 'judge'), searchSubmissions);
router.get('/my/:hackathonId', verifyToken, requireRole('participant'), getMySubmission);

router.post(
  '/',
  verifyToken,
  requireRole('participant'),
  submissionFiles,
  createSubmission
);

router.put(
  '/:id',
  verifyToken,
  requireRole('participant'),
  submissionFiles,
  updateSubmission
);

router.get('/hackathon/:hackathonId', verifyToken, requireRole('organizer', 'admin', 'judge'), getSubmissionsByHackathon);
router.get('/:id', verifyToken, getSubmissionById);
router.patch('/:id/status', verifyToken, requireRole('organizer', 'admin'), updateSubmissionStatus);

module.exports = router;
