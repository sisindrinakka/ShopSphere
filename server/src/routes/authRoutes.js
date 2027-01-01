
import express from 'express'
import {
  registerUser,
  loginUser,
  getProfile,
  changePassword,
  forgotPassword,
  verifyPasswordResetOtp,
  resetPassword
} from '../controllers/authController.js'

import { protect } from '../middleware/authMiddleware.js'
import {
  registerValidation,
  loginValidation,
  changePasswordValidation,
  forgotPasswordValidation,
  verifyOtpValidation,
  resetPasswordValidation
} from '../validators/authValidator.js'
import {
  authLimiter,
  loginLimiter,
  registrationLimiter
} from '../middleware/rateLimitMiddleware.js'

const router = express.Router()

// Register customer or seller
router.post(
  '/register',
  registrationLimiter,
  registerValidation,
  registerUser
)

// Login customer, seller, or admin
router.post(
  '/login',
  loginLimiter,
  loginValidation,
  loginUser
)

// Get logged-in user profile
router.get(
  '/profile',
  protect,
  getProfile
)

router.post(
  '/change-password',
  protect,
  changePasswordValidation,
  changePassword
)

router.post(
  '/forgot-password',
  authLimiter,
  forgotPasswordValidation,
  forgotPassword
)

router.post(
  '/verify-otp',
  authLimiter,
  verifyOtpValidation,
  verifyPasswordResetOtp
)

router.post(
  '/reset-password',
  authLimiter,
  resetPasswordValidation,
  resetPassword
)

export default router
