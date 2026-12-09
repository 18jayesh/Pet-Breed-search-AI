import { Router } from 'express';
import {
  changeAdminPassword,
  getAdminSessionStatus,
  getCurrentAdmin,
  loginAdmin,
  logoutAdmin,
  updateAdminAccount,
} from '../controllers/authController.js';
import { requireAdmin } from '../middlewares/authMiddleware.js';
import { adminLoginLimiter } from '../middlewares/rateLimiter.js';

const router = Router();

router.post('/login', adminLoginLimiter, loginAdmin);
router.post('/logout', logoutAdmin);
router.get('/session', getAdminSessionStatus);
router.get('/me', requireAdmin, getCurrentAdmin);
router.put('/account', requireAdmin, updateAdminAccount);
router.post('/change-password', requireAdmin, changeAdminPassword);

export default router;
