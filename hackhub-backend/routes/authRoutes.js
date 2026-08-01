const express = require('express');
const router = express.Router();
const { signup, login, googleLogin, logout, getMe } = require('../controllers/authController');
const verifyToken = require('../middleware/authMiddleware');

router.post('/signup', signup);
router.post('/login', login);
router.post('/google', googleLogin);
router.post('/logout', logout);
router.get('/me', verifyToken, getMe);

module.exports = router;
