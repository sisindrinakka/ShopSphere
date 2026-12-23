
import express from 'express'

import { protect } from '../middleware/authMiddleware.js'

import {
  getMySellerOrders,
  updateMySellerOrderStatus
} from '../controllers/orderController.js'

import validate from '../middleware/validateMiddleware.js'
import { addProductSchema } from '../validators/productValidation.js'

import {
  addProduct,
  getMyProducts,
  editProduct,
  removeProduct
} from '../controllers/productController.js'

import { authorizeApprovedSeller } from '../middleware/sellerMiddleware.js'

const router = express.Router()

// SELLER DASHBOARD
router.get(
  '/dashboard',
  protect,
  authorizeApprovedSeller,
  (req, res) => {
    res.status(200).json({
      success: true,
      message: 'Welcome to ShopSphere Seller Dashboard',
      user: req.user
    })
  }
)

// CREATE PRODUCT
router.post(
  '/products',
  protect,
  authorizeApprovedSeller,
  validate(addProductSchema),
  addProduct
)

// GET SELLER PRODUCTS
router.get(
  '/products',
  protect,
  authorizeApprovedSeller,
  getMyProducts
)

// UPDATE PRODUCT
router.put(
  '/products/:id',
  protect,
  authorizeApprovedSeller,
  editProduct
)

// DELETE PRODUCT (Soft Delete)
router.delete(
  '/products/:id',
  protect,
  authorizeApprovedSeller,
  removeProduct
)

// GET SELLER ORDERS
router.get(
  '/orders',
  protect,
  authorizeApprovedSeller,
  getMySellerOrders
)

// UPDATE SELLER ORDER STATUS
router.put(
  '/orders/:sellerOrderId/status',
  protect,
  authorizeApprovedSeller,
  updateMySellerOrderStatus
)

export default router
