
import { getAdminDashboardStats,
  getAllUsers,
  getAllSellers,
  updateSellerApplication,
  deactivateAnyProduct,
  getAllOrders,
  getAdminOrderDetails,
  updateAdminOrderStatus,
  updateUserAccountStatus,
  createAdminCategory,
  getAdminCategories,
  updateAdminCategory,
  deleteAdminCategory,
  getSalesSummary,
  getMonthlyRevenue,
  getTopSellingProducts,
  getOrderStatistics,
  getAllProducts,
  updateAnyProduct,
  updateAnyProductStatus,
 } from '../models/adminModel.js'
import {
  getAdminNotifications as getAdminNotificationsModel,
  markAdminNotificationRead as markAdminNotificationReadModel,
  markAllAdminNotificationsRead as markAllAdminNotificationsReadModel,
} from '../models/adminNotificationModel.js'

// Get Admin Dashboard Statistics
export const getAdminDashboard = async (req, res) => {
  try {
    const stats = await getAdminDashboardStats()

    return res.status(200).json({
      success: true,
      message: 'Admin dashboard statistics fetched successfully',
      data: stats
    })
  } catch (error) {
    console.error('Admin Dashboard Error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch admin dashboard statistics'
    })
  }
}

// Get Users List with Pagination and Filtering
export const getUsersList = async (req, res) => {
  try {
    const {
      search = '',
      role = '',
      status = '',
      page = 1,
      limit = 10
    } = req.query

    const pageNumber = Number(page)
    const limitNumber = Number(limit)

    if (
      !Number.isInteger(pageNumber) || pageNumber < 1 ||
      !Number.isInteger(limitNumber) || limitNumber < 1 ||
      limitNumber > 100
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid pagination values'
      })
    }

    if (role && !['customer', 'seller', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user role'
      })
    }

    if (status && !['active', 'inactive'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user status'
      })
    }

    if (typeof search !== 'string' || search.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Search must be a string of at most 100 characters'
      })
    }

    const result = await getAllUsers({
      search,
      role,
      status,
      page: pageNumber,
      limit: limitNumber
    })

    return res.status(200).json({
      success: true,
      message: 'Users fetched successfully',
      data: result
    })
  } catch (error) {
    console.error('Get Users Error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch users'
    })
  }
}

// Get Sellers List with Pagination and Filtering
export const getSellersList = async (req, res) => {
  try {
    const { search = '', status = '' } = req.query

    if (typeof search !== 'string' || search.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Search must be a string of at most 100 characters'
      })
    }

    if (status && !['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid seller status'
      })
    }

    const sellers = await getAllSellers({ search, status })

    return res.status(200).json({
      success: true,
      count: sellers.length,
      data: sellers
    })
  } catch (error) {
    console.error('Get Sellers Error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch sellers'
    })
  }
}

// Review Seller Application (Approve or Reject)
export const reviewSellerApplication = async (req, res) => {
  try {
    const sellerId = Number(req.params.sellerId)
    const { status } = req.body

    if (!Number.isInteger(sellerId) || sellerId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid seller ID'
      })
    }

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be approved or rejected'
      })
    }

    const result = await updateSellerApplication(sellerId, status)

    if (result.notFound) {
      return res.status(404).json({
        success: false,
        message: 'Seller not found'
      })
    }

    if (result.invalidStatus) {
      return res.status(400).json({
        success: false,
        message: 'This seller application has already been reviewed'
      })
    }

    return res.status(200).json({
      success: true,
      message: `Seller application ${status} successfully`,
      data: result
    })
  } catch (error) {
    console.error('Seller Review Error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to review seller application'
    })
  }
}


export const getAdminProducts = async (req, res) => {
  try {
    const { search = '', categoryId = '' } = req.query

    if (typeof search !== 'string' || search.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Search must be a string of at most 100 characters'
      })
    }

    if (
      categoryId &&
      (!Number.isInteger(Number(categoryId)) || Number(categoryId) <= 0)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category ID'
      })
    }

    const products = await getAllProducts({ search, categoryId })

    return res.status(200).json({
      success: true,
      count: products.length,
      data: products
    })
  } catch (error) {
    console.error('Admin Products Error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch products'
    })
  }
}

export const changeAdminProductStatus = async (req, res) => {
  try {
    const productId = Number(req.params.productId)
    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID'
      })
    }

    const isActive = Number(req.body.is_active)
    if (![0, 1].includes(isActive)) {
      return res.status(400).json({
        success: false,
        message: 'is_active must be 0 or 1'
      })
    }

    const affectedRows = await updateAnyProductStatus(productId, isActive)
    if (!affectedRows) {
      return res.status(404).json({
        success: false,
        message: 'Product not found or status unchanged'
      })
    }

    return res.status(200).json({
      success: true,
      message: isActive
        ? 'Product activated successfully'
        : 'Product deactivated successfully'
    })
  } catch (error) {
    console.error('Admin Product Status Error:', error.message)
    return res.status(500).json({
      success: false,
      message: 'Unable to update product status'
    })
  }
}

export const editAnyProduct = async (req, res) => {
  try {
    const productId = Number(req.params.productId)

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID'
      })
    }

    const {
      product_name,
      description,
      price,
      stock_quantity,
      category_id,
      image_url
    } = req.body

    if (
      !product_name?.trim() ||
      !Number.isFinite(Number(price)) ||
      Number(price) < 0 ||
      !Number.isInteger(Number(stock_quantity)) ||
      Number(stock_quantity) < 0 ||
      !Number.isInteger(Number(category_id)) ||
      Number(category_id) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid product details'
      })
    }

    const affectedRows = await updateAnyProduct(productId, {
      product_name,
      description,
      price,
      stock_quantity,
      category_id,
      image_url
    })

    if (!affectedRows) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Product updated successfully'
    })
  } catch (error) {
    console.error('Admin Update Product Error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to update product'
    })
  }
}

// Soft delete / deactivate product
export const deactivateAdminProduct = async (req, res) => {
  try {
    const productId = Number(req.params.productId)

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID'
      })
    }

    const affectedRows = await deactivateAnyProduct(productId)

    if (!affectedRows) {
      return res.status(404).json({
        success: false,
        message: 'Active product not found'
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Product deactivated successfully'
    })
  } catch (error) {
    console.error('Admin Deactivate Product Error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to deactivate product'
    })
  }
}


const allowedOrderStatuses = [
  'pending',
  'processing',
  'shipped',
  'delivered',
  'cancelled'
]

// View all orders
export const getAdminOrders = async (req, res) => {
  try {
    const { search = '', status = '' } = req.query

    if (typeof search !== 'string' || search.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Search must be a string of at most 100 characters'
      })
    }

    if (status && !allowedOrderStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order status'
      })
    }

    const orders = await getAllOrders({ search, status })

    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    })
  } catch (error) {
    console.error('Admin Orders Error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch orders'
    })
  }
}

// View individual order
export const getAdminOrder = async (req, res) => {
  try {
    const orderId = Number(req.params.orderId)

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID'
      })
    }

    const order = await getAdminOrderDetails(orderId)

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      })
    }

    return res.status(200).json({
      success: true,
      data: order
    })
  } catch (error) {
    console.error('Admin Order Details Error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch order details'
    })
  }
}

// Update overall order status
export const changeAdminOrderStatus = async (req, res) => {
  try {
    const orderId = Number(req.params.orderId)
    const { status } = req.body

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID'
      })
    }

    if (!allowedOrderStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order status'
      })
    }

    const affectedRows = await updateAdminOrderStatus(orderId, status)

    if (!affectedRows) {
      return res.status(404).json({
        success: false,
        message: 'Order not found or status unchanged'
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Order status updated successfully'
    })
  } catch (error) {
    console.error('Admin Update Order Error:', error)

    if (error.message === 'ORDER_NOT_FOUND') {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      })
    }

    if (error.message === 'INVALID_ORDER_STATUS_TRANSITION') {
      return res.status(400).json({
        success: false,
        message: 'This order cannot be moved to the selected status'
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Unable to update order status'
    })
  }
}

// Activate or deactivate user account
export const changeUserAccountStatus = async (req, res) => {
  try {
    const userId = Number(req.params.userId)
    const { is_active } = req.body

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID'
      })
    }

    const activeStatus = Number(is_active)

    if (![0, 1].includes(activeStatus)) {
      return res.status(400).json({
        success: false,
        message: 'is_active must be 0 or 1'
      })
    }

    const affectedRows = await updateUserAccountStatus(
      userId,
      activeStatus
    )

    if (!affectedRows) {
      return res.status(404).json({
        success: false,
        message: 'Customer or seller not found, or account status unchanged'
      })
    }

    return res.status(200).json({
      success: true,
      message: is_active
        ? 'User account activated successfully'
        : 'User account deactivated successfully'
    })
  } catch (error) {
    console.error('Change User Status Error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to update user account status'
    })
  }
}

// CATEGORY MANAGEMENT
export const addCategory = async (req, res) => {
  try {
    const { category_name, description = '' } = req.body

    if (!category_name || !category_name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required'
      })
    }

    const categoryId = await createAdminCategory(
      category_name.trim(),
      description
    )

    return res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: { categoryId }
    })
  } catch (error) {
    console.error('Create Category Error:', error)

    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'Category already exists'
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Unable to create category'
    })
  }
}

// Get all categories
export const getCategories = async (req, res) => {
  try {
    const categories = await getAdminCategories()

    return res.status(200).json({
      success: true,
      count: categories.length,
      data: categories
    })
  } catch (error) {
    console.error('Get Categories Error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch categories'
    })
  }
}

export const editCategory = async (req, res) => {
  try {
    const categoryId = Number(req.params.categoryId)
    const { category_name, description = '' } = req.body

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category ID'
      })
    }

    if (!category_name || !category_name.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Category name is required'
      })
    }

    const affectedRows = await updateAdminCategory(
      categoryId,
      category_name.trim(),
      description
    )

    if (!affectedRows) {
      return res.status(404).json({
        success: false,
        message: 'Category not found or no changes made'
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Category updated successfully'
    })
  } catch (error) {
    console.error('Update Category Error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to update category'
    })
  }
}

// Delete category
export const removeCategory = async (req, res) => {
  try {
    const categoryId = Number(req.params.categoryId)

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category ID'
      })
    }

    const affectedRows = await deleteAdminCategory(categoryId)

    if (!affectedRows) {
      return res.status(409).json({
        success: false,
        message: 'Category not found or products are assigned to it'
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Category deleted successfully'
    })
  } catch (error) {
    console.error('Delete Category Error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to delete category'
    })
  }
}


// Reports & Analytics Controllers

export const getSalesSummaryReport = async (req, res) => {
  try {
    const data = await getSalesSummary()

    return res.status(200).json({
      success: true,
      message: 'Sales summary fetched successfully',
      data
    })
  } catch (error) {
    console.error('Sales Summary Error:', error)
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch sales summary'
    })
  }
}

export const getMonthlyRevenueReport = async (req, res) => {
  const requestedMonths = req.query.months
  const allowedMonthValues = ['3', '6', '12']

  if (
    requestedMonths !== undefined &&
    (
      typeof requestedMonths !== 'string' ||
      !allowedMonthValues.includes(requestedMonths)
    )
  ) {
    return res.status(400).json({
      success: false,
      message: 'Months must be 3, 6, or 12'
    })
  }

  const months = requestedMonths === undefined ? 6 : Number(requestedMonths)

  try {
    const data = await getMonthlyRevenue(months)

    return res.status(200).json({
      success: true,
      message: 'Monthly revenue fetched successfully',
      data
    })
  } catch (error) {
    console.error('Monthly Revenue Error:', error)
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch monthly revenue'
    })
  }
}

export const getTopProductsReport = async (req, res) => {
  try {
    const data = await getTopSellingProducts()

    return res.status(200).json({
      success: true,
      message: 'Top selling products fetched successfully',
      data
    })
  } catch (error) {
    console.error('Top Products Error:', error)
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch top selling products'
    })
  }
}

export const getOrderStatisticsReport = async (req, res) => {
  try {
    const data = await getOrderStatistics()

    return res.status(200).json({
      success: true,
      message: 'Order statistics fetched successfully',
      data
    })
  } catch (error) {
    console.error('Order Statistics Error:', error)
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch order statistics'
    })
  }
}

export const getAdminNotifications = async (req, res) => {
  try {
    const data = await getAdminNotificationsModel()
    return res.status(200).json({
      success: true,
      data
    })
  } catch (error) {
    console.error('Admin Notifications Error:', error.message)
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch notifications'
    })
  }
}

export const markAdminNotificationRead = async (req, res) => {
  try {
    const notificationId = Number(req.params.notificationId)
    if (!Number.isSafeInteger(notificationId) || notificationId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid notification ID'
      })
    }

    const result = await markAdminNotificationReadModel(notificationId)
    if (!result.found) {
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
    console.error('Mark Admin Notification Error:', error.message)
    return res.status(500).json({
      success: false,
      message: 'Unable to update notification'
    })
  }
}

export const markAllAdminNotificationsRead = async (req, res) => {
  try {
    await markAllAdminNotificationsReadModel()
    return res.status(200).json({
      success: true,
      message: 'All notifications marked as read'
    })
  } catch (error) {
    console.error('Mark All Admin Notifications Error:', error.message)
    return res.status(500).json({
      success: false,
      message: 'Unable to update notifications'
    })
  }
}
