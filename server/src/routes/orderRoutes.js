
import express from 'express'
import { checkoutValidation } from '../validators/checkoutValidator.js'
import {
  protect,
  authorizeRoles
} from '../middleware/authMiddleware.js'

import {
  placeOrder,
  getMyOrders,
  getMyOrderDetails,
  cancelMyOrder
} from '../controllers/orderController.js'

const router = express.Router()

// Checkout
router.post(
  '/checkout',
  protect,
  authorizeRoles('customer'),
  checkoutValidation,
  placeOrder
)

// Customer order history
router.get(
  '/my-orders',
  protect,
  authorizeRoles('customer'),
  getMyOrders
)

// Get individual order details
router.get(
  '/:orderId',
  protect,
  authorizeRoles('customer'),
  getMyOrderDetails
)
// Cancel customer order
router.post(
  '/:orderId/cancel',
  protect,
  authorizeRoles('customer'),
  cancelMyOrder
)

export default router
