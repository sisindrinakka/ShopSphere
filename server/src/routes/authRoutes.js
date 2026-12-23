
import express from 'express'
import {
  registerUser,
  loginUser,
  getProfile
} from '../controllers/authController.js'

import { protect } from '../middleware/authMiddleware.js'
import {
  registerValidation,
  loginValidation
} from '../validators/authValidator.js'

const router = express.Router()

// Register customer or seller
router.post(
  '/register',
  registerValidation,
  registerUser
)

// Login customer, seller, or admin
router.post(
  '/login',
  loginValidation,
  loginUser
)

// Get logged-in user profile
router.get(
  '/profile',
  protect,
  getProfile
)

export default router
