
import express from 'express'
import { protect, authorizeRoles } from '../middleware/authMiddleware.js'
import {
  getAdminDashboard,
  getUsersList,
  getSellersList,
  reviewSellerApplication,
  deactivateAdminProduct,
  getAdminProducts,
  editAnyProduct,
  changeAdminProductStatus,
  getAdminOrders,
  getAdminOrder,
  changeAdminOrderStatus,
  changeUserAccountStatus,
  addCategory,
  getCategories,
  editCategory,
  removeCategory,
  getSalesSummaryReport,
  getMonthlyRevenueReport,
  getTopProductsReport,
  getOrderStatisticsReport,
  getAdminNotifications,
  markAdminNotificationRead,
  markAllAdminNotificationsRead,

} from '../controllers/adminController.js'
import {
  sellerStatusValidation,
  adminProductValidation,
  adminProductIdValidation,
  adminProductStatusValidation,
  adminOrderStatusValidation,
  userStatusValidation,
  categoryCreateValidation,
  categoryUpdateValidation,
  categoryIdValidation
} from '../validators/adminValidator.js'

const router = express.Router()

router.get(
  '/notifications',
  protect,
  authorizeRoles('admin'),
  getAdminNotifications
)

router.patch(
  '/notifications/:notificationId/read',
  protect,
  authorizeRoles('admin'),
  markAdminNotificationRead
)

router.patch(
  '/notifications/read-all',
  protect,
  authorizeRoles('admin'),
  markAllAdminNotificationsRead
)

// Admin Dashboard
router.get(
  '/dashboard',
  protect,
  authorizeRoles('admin'),
  getAdminDashboard
)

// View All Users
router.get(
  '/users',
  protect,
  authorizeRoles('admin'),
  getUsersList
)

// View All Sellers
router.get(
  '/sellers',
  protect,
  authorizeRoles('admin'),
  getSellersList
)


router.patch(
  '/sellers/:sellerId/status',
  protect,
  authorizeRoles('admin'),
  sellerStatusValidation,
  reviewSellerApplication
)


router.get(
  '/products',
  protect,
  authorizeRoles('admin'),
  getAdminProducts
)

router.put(
  '/products/:productId',
  protect,
  authorizeRoles('admin'),
  adminProductValidation,
  editAnyProduct
)

router.patch(
  '/products/:productId/status',
  protect,
  authorizeRoles('admin'),
  adminProductStatusValidation,
  changeAdminProductStatus
)

router.delete(
  '/products/:productId',
  protect,
  authorizeRoles('admin'),
  adminProductIdValidation,
  deactivateAdminProduct
)


router.get(
  '/orders',
  protect,
  authorizeRoles('admin'),
  getAdminOrders
)

router.get(
  '/orders/:orderId',
  protect,
  authorizeRoles('admin'),
  getAdminOrder
)

router.patch(
  '/orders/:orderId/status',
  protect,
  authorizeRoles('admin'),
  adminOrderStatusValidation,
  changeAdminOrderStatus
)


router.patch(
  '/users/:userId/status',
  protect,
  authorizeRoles('admin'),
  userStatusValidation,
  changeUserAccountStatus
)


router.post(
  '/categories',
  protect,
  authorizeRoles('admin'),
  categoryCreateValidation,
  addCategory
)

router.get(
  '/categories',
  protect,
  authorizeRoles('admin'),
  getCategories
)

router.put(
  '/categories/:categoryId',
  protect,
  authorizeRoles('admin'),
  categoryUpdateValidation,
  editCategory
)

router.delete(
  '/categories/:categoryId',
  protect,
  authorizeRoles('admin'),
  categoryIdValidation,
  removeCategory
)


// Reports & Analytics
router.get('/reports/sales-summary', protect, authorizeRoles('admin'), getSalesSummaryReport)

router.get('/reports/monthly-revenue', protect, authorizeRoles('admin'), getMonthlyRevenueReport)

router.get('/reports/top-products', protect, authorizeRoles('admin'), getTopProductsReport)

router.get('/reports/order-statistics', protect, authorizeRoles('admin'), getOrderStatisticsReport)


export default router
