import express from 'express'

import {
  protect,
  authorizeRoles
} from '../middleware/authMiddleware.js'
import {
  addCartValidation,
  updateCartValidation,
  deleteCartValidation
} from '../validators/cartValidator.js'
import {
  addCartItem,
  getMyCart,
  updateMyCartItem,
  deleteMyCartItem
} from '../controllers/cartController.js'

const router = express.Router()

router.post(
  '/add',
  protect,
  authorizeRoles('customer'),
  addCartValidation,
  addCartItem
)

router.get(
  '/',
  protect,
  authorizeRoles('customer'),
  getMyCart
)

router.put(
  '/:cartItemId',
  protect,
  authorizeRoles('customer'),
  updateCartValidation,
  updateMyCartItem
)

router.delete(
  '/:cartItemId',
  protect,
  authorizeRoles('customer'),
  deleteCartValidation,
  deleteMyCartItem
)

export default router