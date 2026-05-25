import express from 'express';
import { signup, login, googleLogin, getProfile, updateProfile } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { upload } from '../config/uploadConfig.js';

const router = express.Router();

router.post('/signup', signup);
router.post('/login', login);
router.post('/google', googleLogin);
router.route('/profile')
  .get(protect, getProfile)
  .put(protect, upload.fields([
    { name: 'logo', maxCount: 1 },
    { name: 'qrLogo', maxCount: 1 },
    { name: 'menuBanner', maxCount: 1 }
  ]), updateProfile);

export default router;
