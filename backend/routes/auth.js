import express from 'express';
import rateLimit from 'express-rate-limit';
import {
  getSetupStatus,
  login,
  logout,
  refresh,
  registerFirstUser
} from '../controllers/authController.js';

const router = express.Router();
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many authentication attempts. Try again later.' }
});
const refreshLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many refresh requests. Try again later.' }
});

router.get('/setup-status', getSetupStatus);
router.post('/register', loginLimiter, registerFirstUser);
router.post('/login', loginLimiter, login);
router.post('/refresh', refreshLimiter, refresh);
router.post('/logout', refreshLimiter, logout);

export default router;
