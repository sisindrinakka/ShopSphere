
import express from 'express'

import { protect } from '../middleware/authMiddleware.js'

import {
  getMySellerOrders,
  getMySellerOrderDetails,
  updateMySellerOrderStatus
} from '../controllers/orderController.js'

import validate from '../middleware/validateMiddleware.js'
import { addProductSchema } from '../validators/productValidation.js'
import { sellerProfileValidation } from '../validators/authValidator.js'
import { updateSellerProfile } from '../controllers/authController.js'

import {
  addProduct,
  getMyProducts,
  editProduct,
  removeProduct,
  reactivateSellerProduct
} from '../controllers/productController.js'

import { authorizeApprovedSeller } from '../middleware/sellerMiddleware.js'
import { getSellerDashboardStats } from '../models/dashboardModel.js'
import { getSellerReports } from '../models/reportModel.js'
import {
  getSellerNotifications,
  markSellerNotificationRead,
  markAllSellerNotificationsRead,
} from '../models/notificationModel.js'
import {
  getSellerReviews,
  getSellerReviewSummary,
} from '../controllers/reviewController.js'

const router = express.Router()

// SELLER DASHBOARD
router.get(
  '/dashboard',
  protect,
  authorizeApprovedSeller,
  async (req, res) => {
    try {
      const data = await getSellerDashboardStats(req.user.userId)
      return res.status(200).json({
        success: true,
        message: 'Seller dashboard fetched successfully',
        data
      })
    } catch (error) {
      console.error('Seller Dashboard Error:', error.message)
      return res.status(500).json({
        success: false,
        message: 'Unable to fetch seller dashboard'
      })
    }
  }
)

router.put(
  '/profile',
  protect,
  authorizeApprovedSeller,
  ...sellerProfileValidation,
  updateSellerProfile
)

router.get(
  '/reports',
  protect,
  authorizeApprovedSeller,
  async (req, res) => {
    try {
      const allowedRanges = [
        'today',
        '7days',
        '30days',
        'month',
        'custom',
      ]
      const range = req.query.range || '30days'

      if (!allowedRanges.includes(range)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid report range'
        })
      }

      if (
        range === 'custom' &&
        (!req.query.from || !req.query.to)
      ) {
        return res.status(400).json({
          success: false,
          message: 'Custom reports require from and to dates'
        })
      }

      const data = await getSellerReports(
        req.user.userId,
        range,
        req.query.from,
        req.query.to
      )

      return res.status(200).json({
        success: true,
        message: 'Seller reports fetched successfully',
        data
      })
    } catch (error) {
      if (error.customRangeTooLong) {
        return res.status(400).json({
          success: false,
          message: 'Custom date range cannot exceed 366 days'
        })
      }

      if (error.message === 'INVALID_DATE_RANGE') {
        return res.status(400).json({
          success: false,
          message: 'Invalid date range'
        })
      }

      console.error('Seller Reports Error:', error.message)
      return res.status(500).json({
        success: false,
        message: 'Unable to fetch seller reports'
      })
    }
  }
)

router.get(
  '/reviews/summary',
  protect,
  authorizeApprovedSeller,
  getSellerReviewSummary
)

router.get(
  '/reviews',
  protect,
  authorizeApprovedSeller,
  getSellerReviews
)

router.get(
  '/notifications',
  protect,
  authorizeApprovedSeller,
  async (req, res) => {
    try {
      const data = await getSellerNotifications(req.user.userId)
      return res.status(200).json({
        success: true,
        data
      })
    } catch (error) {
      console.error('Seller Notifications Error:', error.message)
      return res.status(500).json({
        success: false,
        message: 'Unable to fetch notifications'
      })
    }
  }
)

router.patch(
  '/notifications/:notificationId/read',
  protect,
  authorizeApprovedSeller,
  async (req, res) => {
    try {
      const notificationId = Number(req.params.notificationId)
      if (!Number.isSafeInteger(notificationId) || notificationId <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Invalid notification ID'
        })
      }

      const affectedRows = await markSellerNotificationRead(
        req.user.userId,
        notificationId
      )

      if (affectedRows !== 1) {
        return res.status(404).json({
          success: false,
          message: 'Notification not found'
        })
      }

      return res.status(200).json({
        success: true,
        message: 'Notification marked as read'
      })
    } catch (error) {
      console.error('Mark Seller Notification Error:', error.message)
      return res.status(500).json({
        success: false,
        message: 'Unable to update notification'
      })
    }
  }
)

router.patch(
  '/notifications/read-all',
  protect,
  authorizeApprovedSeller,
  async (req, res) => {
    try {
      await markAllSellerNotificationsRead(req.user.userId)
      return res.status(200).json({
        success: true,
        message: 'All notifications marked as read'
      })
    } catch (error) {
      console.error('Mark All Seller Notifications Error:', error.message)
      return res.status(500).json({
        success: false,
        message: 'Unable to update notifications'
      })
    }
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

// Reactivate product
router.patch(
  '/products/:id/reactivate',
  protect,
  authorizeApprovedSeller,
  reactivateSellerProduct
)

// GET SELLER ORDERS
router.get(
  '/orders',
  protect,
  authorizeApprovedSeller,
  getMySellerOrders
)

router.get(
  '/orders/:sellerOrderId',
  protect,
  authorizeApprovedSeller,
  getMySellerOrderDetails
)

// UPDATE SELLER ORDER STATUS
router.put(
  '/orders/:sellerOrderId/status',
  protect,
  authorizeApprovedSeller,
  updateMySellerOrderStatus
)

export default router
