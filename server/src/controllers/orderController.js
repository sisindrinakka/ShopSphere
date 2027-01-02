
import { createOrder,
      getOrdersByUser,
      getOrderDetails,
      cancelCustomerOrder,
      getSellerOrders,
      updateSellerOrderStatus,
      getSellerOrderDetails

 } from '../models/orderModel.js'

export const placeOrder = async (req, res) => {
  try {
    // Get logged-in customer ID from JWT
    const userId = req.user.userId

    // Get selected shipping address
    const { addressId, paymentMethod } = req.body

    // Validate addressId
    if (
      !addressId ||
      !Number.isInteger(Number(addressId)) ||
      Number(addressId) <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Valid addressId is required'
      })
    }

    // Create order
    const order = await createOrder(
      userId,
      Number(addressId),
      paymentMethod
    )

    return res.status(201).json({
      success: true,
      message: order.message,
      data: {
        orderId: order.orderId,
        totalAmount: order.totalAmount
      }
    })

  } catch (error) {
    console.error('Place Order Error:', error)

    return res.status(400).json({
      success: false,
      message: error.message || 'Unable to place order'
    })
  }
}

// Get customer's order history
export const getMyOrders = async (req, res) => {
  try {
    const userId = req.user.userId

    const orders = await getOrdersByUser(userId)

    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    })

  } catch (error) {
    console.error('Get Orders Error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch orders'
    })
  }
}

// Get details of a specific customer order
export const getMyOrderDetails = async (req, res) => {
  try {
    const userId = req.user.userId
    const orderId = Number(req.params.orderId)

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID'
      })
    }

    const order = await getOrderDetails(userId, orderId)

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
    console.error('Get Order Details Error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch order details'
    })
  }
}

// Cancel a specific customer order
export const cancelMyOrder = async (req, res) => {
  try {
    const userId = req.user.userId
    const orderId = Number(req.params.orderId)

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid order ID'
      })
    }

    const result = await cancelCustomerOrder(userId, orderId)

    return res.status(200).json({
      success: true,
      message: result.message
    })

  } catch (error) {
    console.error('Cancel Order Error:', error)

    const statusCode =
      error.message === 'Order not found' ? 404 : 400

    return res.status(statusCode).json({
      success: false,
      message: error.message || 'Unable to cancel order'
    })
  }
}

// Get seller's incoming orders
export const getMySellerOrders = async (req, res) => {
  try {
    const sellerId = req.user.userId

    const orders = await getSellerOrders(sellerId)

    return res.status(200).json({
      success: true,
      count: orders.length,
      data: orders
    })

  } catch (error) {
    console.error('Get Seller Orders Error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch seller orders'
    })
  }
}

export const getMySellerOrderDetails = async (req, res) => {
  try {
    const sellerId = req.user.userId
    const sellerOrderId = Number(req.params.sellerOrderId)

    if (
      !Number.isInteger(sellerOrderId) ||
      sellerOrderId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid seller order ID'
      })
    }

    const order = await getSellerOrderDetails(
      sellerId,
      sellerOrderId
    )

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Seller order not found'
      })
    }

    return res.status(200).json({
      success: true,
      data: order
    })
  } catch (error) {
    console.error('Get Seller Order Details Error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch seller order details'
    })
  }
}

// Update the status of a specific seller order
export const updateMySellerOrderStatus = async (req, res) => {
  try {
    const sellerId = req.user.userId
    const sellerOrderId = Number(req.params.sellerOrderId)
    const { status } = req.body

    if (
      !Number.isInteger(sellerOrderId) ||
      sellerOrderId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid seller order ID'
      })
    }

    const allowedStatuses = [
      'processing',
      'shipped',
      'delivered'
    ]

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status'
      })
    }

    const result = await updateSellerOrderStatus(
      sellerId,
      sellerOrderId,
      status
    )

    return res.status(200).json({
      success: true,
      message: result.message,
      data: {
        status: result.status
      }
    })

  } catch (error) {
    console.error('Update Seller Order Status Error:', error)

    const statusCode =
      error.message === 'Seller order not found' ? 404 : 400

    return res.status(statusCode).json({
      success: false,
      message: error.message || 'Unable to update order status'
    })
  }
}
