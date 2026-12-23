import express from 'express'

import {
  protect,
  authorizeRoles
} from '../middleware/authMiddleware.js'
import {
  addWishlistValidation,
  deleteWishlistValidation
} from '../validators/wishlistValidator.js'
import {
  addWishlistItem,
  getMyWishlist,
  deleteWishlistItem
} from '../controllers/wishlistController.js'

const router = express.Router()

// Add product to wishlist
router.post(
  '/add',
  protect,
  authorizeRoles('customer'),
  addWishlistValidation,
  addWishlistItem
)

router.get(
  '/',
  protect,
  authorizeRoles('customer'),
  getMyWishlist
)

router.delete(
  '/:wishlistItemId',
  protect,
  authorizeRoles('customer'),
  deleteWishlistValidation,
  deleteWishlistItem
)

export default router