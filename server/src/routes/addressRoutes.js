
import express from 'express'

import { addressValidation } from '../validators/addressValidator.js'

import {
  protect,
  authorizeRoles
} from '../middleware/authMiddleware.js'

import {
  createAddress,
  getMyAddresses,
  editAddress,
  removeAddress
} from '../controllers/addressController.js'

const router = express.Router()

// Add address
router.post(
  '/',
  protect,
  authorizeRoles('customer'),
  addressValidation,
  createAddress
)

// Get customer addresses
router.get(
  '/',
  protect,
  authorizeRoles('customer'),
  getMyAddresses
)

// Update address
router.put(
  '/:id',
  protect,
  authorizeRoles('customer'),
  addressValidation,
  editAddress
)

// Delete address
router.delete(
  '/:id',
  protect,
  authorizeRoles('customer'),
  removeAddress
)

export default router
   