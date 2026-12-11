const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');

router.post('/register', AuthController.register);
router.post('/login', AuthController.login);
router.post('/logout', AuthController.logout);
router.get('/me', authenticateToken, AuthController.getMe);
router.get('/notifications', authenticateToken, AuthController.getNotifications);
router.patch('/notifications/:id/read', authenticateToken, AuthController.markNotificationRead);

module.exports = router;
