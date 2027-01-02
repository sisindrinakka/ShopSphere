
import { randomUUID } from 'node:crypto'
import pool from '../config/db.js'
import { createSellerNotification } from './notificationModel.js'

const createOrderError = (code, message) => {
  const error = new Error(message)
  error.orderCode = code
  return error
}

// Create customer order using a MySQL transaction
export const createOrder = async (userId, addressId, paymentMethod) => {
  const connection = await pool.getConnection()

  try {
    await connection.beginTransaction()

    // 1. Verify shipping address belongs to this customer
    const [addresses] = await connection.execute(
      `SELECT
          recipient_name,
          phone,
          address_line1,
          address_line2,
          city,
          state,
          postal_code,
          country
       FROM addresses
       WHERE address_id = ?
         AND user_id = ?`,
      [addressId, userId]
    )

    if (addresses.length === 0) {
      throw createOrderError(
        'INVALID_SHIPPING_ADDRESS',
        'Invalid shipping address'
      )
    }

    const address = addresses[0]

    // Build complete shipping address snapshot
    const shippingAddress = [
      address.recipient_name,
      address.phone,
      address.address_line1,
      address.address_line2,
      address.city,
      address.state,
      address.postal_code,
      address.country
    ].filter(Boolean).join(', ')

    // 2. Get customer's cart and lock product rows
    const [cartItems] = await connection.execute(
      `SELECT
          ci.product_id,
          ci.quantity,
          p.seller_id,
          p.product_name,
          p.price,
          p.stock_quantity,
          p.is_active
       FROM cart_items ci
       INNER JOIN products p
         ON ci.product_id = p.product_id
       WHERE ci.user_id = ?
       ORDER BY p.product_id
       FOR UPDATE`,
      [userId]
    )

    if (cartItems.length === 0) {
      throw createOrderError('EMPTY_CART', 'Your cart is empty')
    }

    // 3. Validate products and calculate total
    let totalAmount = 0

    for (const item of cartItems) {
      if (!item.is_active) {
        throw createOrderError(
          'PRODUCT_UNAVAILABLE',
          `Product ${item.product_name} is unavailable`
        )
      }

      if (item.stock_quantity < item.quantity) {
        throw createOrderError(
          'INSUFFICIENT_STOCK',
          `Insufficient stock for ${item.product_name}`
        )
      }

      totalAmount += Number(item.price) * item.quantity
    }

    totalAmount = Number(totalAmount.toFixed(2))

    // 4. Create main order
    const [orderResult] = await connection.execute(
      `INSERT INTO orders
       (user_id, total_amount, shipping_address)
       VALUES (?, ?, ?)`,
      [userId, totalAmount, shippingAddress]
    )

    const orderId = orderResult.insertId
    const storedPaymentMethod =
      paymentMethod === 'online' ? 'simulated' : paymentMethod

    await connection.execute(
      `INSERT INTO payments
       (order_id, payment_method, amount, payment_status)
       VALUES (?, ?, ?, 'pending')`,
      [orderId, storedPaymentMethod, totalAmount]
    )

    await connection.execute(
      `INSERT IGNORE INTO admin_notifications
       (type, title, message, reference_type, reference_id)
       VALUES ('order', 'New Order Received',
         'A new customer order has been placed on ShopSphere.',
         'order', ?)`,
      [orderId]
    )

    // 5. Group cart products by seller
    const sellerGroups = new Map()

    for (const item of cartItems) {
      const sellerId = item.seller_id
      const subtotal = Number(
        (Number(item.price) * item.quantity).toFixed(2)
      )

      if (!sellerGroups.has(sellerId)) {
        sellerGroups.set(sellerId, {
          subtotal: 0,
          items: []
        })
      }

      const sellerGroup = sellerGroups.get(sellerId)

      sellerGroup.subtotal += subtotal

      sellerGroup.items.push({
        ...item,
        subtotal
      })
    }

    // 6. Create seller orders and order items
    for (const [sellerId, sellerGroup] of sellerGroups) {
      sellerGroup.subtotal = Number(
        sellerGroup.subtotal.toFixed(2)
      )

      const [sellerOrderResult] = await connection.execute(
        `INSERT INTO seller_orders
         (order_id, seller_id, subtotal)
         VALUES (?, ?, ?)`,
        [orderId, sellerId, sellerGroup.subtotal]
      )

      const sellerOrderId = sellerOrderResult.insertId

      await createSellerNotification(
        connection,
        sellerId,
        'order',
        'New Order Received',
        `You received a new order for ${sellerGroup.items.length} product type${sellerGroup.items.length === 1 ? '' : 's'}.`,
        'seller_order',
        sellerOrderId
      )

      for (const item of sellerGroup.items) {
        // Insert order item
        await connection.execute(
          `INSERT INTO order_items
           (
             seller_order_id,
             product_id,
             product_name,
             unit_price,
             quantity,
             subtotal
           )
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            sellerOrderId,
            item.product_id,
            item.product_name,
            item.price,
            item.quantity,
            item.subtotal
          ]
        )

        // 7. Reduce product stock safely
        const [stockResult] = await connection.execute(
          `UPDATE products
           SET stock_quantity = stock_quantity - ?
           WHERE product_id = ?
             AND is_active = TRUE
             AND stock_quantity >= ?`,
          [
            item.quantity,
            item.product_id,
            item.quantity
          ]
        )

        if (stockResult.affectedRows !== 1) {
          throw createOrderError(
            'STOCK_UPDATE_CONFLICT',
            `Unable to update stock for ${item.product_name}`
          )
        }

        const remainingStock =
          Number(item.stock_quantity) - Number(item.quantity)

        if (remainingStock === 0) {
          await createSellerNotification(
            connection,
            sellerId,
            'stock',
            'Out of Stock',
            `${item.product_name} is now out of stock.`,
            'product_out_stock',
            item.product_id,
            randomUUID()
          )
        } else if (
          Number(item.stock_quantity) >= 5 &&
          remainingStock > 0 &&
          remainingStock < 5
        ) {
          await createSellerNotification(
            connection,
            sellerId,
            'stock',
            'Low Stock Alert',
            `${item.product_name} has ${remainingStock} unit${remainingStock === 1 ? '' : 's'} remaining.`,
            'product_low_stock',
            item.product_id,
            randomUUID()
          )
        }
      }
    }

    // 8. Clear customer's cart
    await connection.execute(
      `DELETE FROM cart_items
       WHERE user_id = ?`,
      [userId]
    )

    // 9. Commit transaction
    await connection.commit()

    return {
      orderId,
      totalAmount,
      message: 'Order placed successfully'
    }

  } catch (error) {
    await connection.rollback()
    throw error

  } finally {
    connection.release()
  }
}

// Get all orders placed by a customer
export const getOrdersByUser = async (userId) => {
  const [orders] = await pool.execute(
    `SELECT
       order_id,
       total_amount,
       shipping_address,
       order_status,
       created_at
     FROM orders
     WHERE user_id = ?
     ORDER BY created_at DESC`,
    [userId]
  )

  return orders
}

// Get details of one order belonging to a customer
export const getOrderDetails = async (userId, orderId) => {
  // First, verify that this order belongs to the customer
  const [orders] = await pool.execute(
    `SELECT
       order_id,
       total_amount,
       shipping_address,
       order_status,
       created_at
     FROM orders
     WHERE order_id = ?
       AND user_id = ?`,
    [orderId, userId]
  )

  if (orders.length === 0) {
    return null
  }

  // Fetch seller orders and their products
  const [items] = await pool.execute(
    `SELECT
       so.seller_order_id,
       so.seller_id,
       so.subtotal AS seller_subtotal,
       so.seller_order_status,
       oi.order_item_id,
       oi.product_id,
       oi.product_name,
       oi.unit_price,
       oi.quantity,
       oi.subtotal
     FROM seller_orders so
     INNER JOIN order_items oi
       ON so.seller_order_id = oi.seller_order_id
     WHERE so.order_id = ?
     ORDER BY so.seller_order_id, oi.order_item_id`,
    [orderId]
  )

  return {
    ...orders[0],
    items
  }
}

// Cancel a customer's order if it's still pending
export const cancelCustomerOrder = async (userId, orderId) => {
  const connection = await pool.getConnection()

  try {
    await connection.beginTransaction()

    // 1. Verify order belongs to customer and lock it
    const [orders] = await connection.execute(
      `SELECT order_id, order_status
       FROM orders
       WHERE order_id = ?
         AND user_id = ?
       FOR UPDATE`,
      [orderId, userId]
    )

    if (orders.length === 0) {
      throw createOrderError('ORDER_NOT_FOUND', 'Order not found')
    }

    // 2. Allow cancellation only for pending orders
    if (orders[0].order_status !== 'pending') {
      throw createOrderError(
        'ORDER_NOT_CANCELLABLE',
        'Only pending orders can be cancelled'
      )
    }

    // 3. Get ordered products and quantities
    const [items] = await connection.execute(
      `SELECT
         oi.product_id,
         oi.quantity
       FROM seller_orders so
       INNER JOIN order_items oi
         ON so.seller_order_id = oi.seller_order_id
       WHERE so.order_id = ?`,
      [orderId]
    )

    // 4. Restore product stock
    for (const item of items) {
      const [productBefore] = await connection.execute(
        `SELECT p.seller_id, p.product_name, p.stock_quantity
         FROM products p
         WHERE p.product_id = ?
         FOR UPDATE`,
        [item.product_id]
      )

      if (productBefore.length === 0) {
        continue
      }

      const previousStock = Number(productBefore[0].stock_quantity)
      await connection.execute(
        `UPDATE products
         SET stock_quantity = stock_quantity + ?
         WHERE product_id = ?`,
        [item.quantity, item.product_id]
      )

      const nextStock = previousStock + Number(item.quantity)

      if (
        (previousStock === 0 || previousStock < 5) &&
        nextStock >= 5
      ) {
        await createSellerNotification(
          connection,
          productBefore[0].seller_id,
          'stock',
          'Stock Restored',
          `${productBefore[0].product_name} has been restocked to ${nextStock} units after order cancellation.`,
          'product_restock_cancellation',
          item.product_id,
          randomUUID()
        )
      }
    }

    // 5. Cancel main order
    await connection.execute(
      `UPDATE orders
       SET order_status = 'cancelled'
       WHERE order_id = ?`,
      [orderId]
    )

    // 6. Cancel all seller orders
    await connection.execute(
      `UPDATE seller_orders
       SET seller_order_status = 'cancelled'
       WHERE order_id = ?`,
      [orderId]
    )

    await connection.commit()

    return {
      message: 'Order cancelled successfully'
    }

  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

// Get all orders for a specific seller
export const getSellerOrders = async (sellerId) => {
  const [orders] = await pool.execute(
    `SELECT
       so.seller_order_id,
       so.order_id,
       so.subtotal,
       so.seller_order_status,
       so.created_at,
       o.shipping_address,
       o.order_status,
       oi.order_item_id,
       oi.product_id,
       oi.product_name,
       oi.unit_price,
       oi.quantity,
       oi.subtotal AS item_subtotal
     FROM seller_orders so
     INNER JOIN orders o
       ON so.order_id = o.order_id
     INNER JOIN order_items oi
       ON so.seller_order_id = oi.seller_order_id
     WHERE so.seller_id = ?
     ORDER BY so.created_at DESC`,
    [sellerId]
  )

  return orders
}

export const getSellerOrderDetails = async (
  sellerId,
  sellerOrderId
) => {
  const [orders] = await pool.execute(
    `SELECT
       so.seller_order_id,
       so.order_id,
       so.subtotal,
       so.seller_order_status,
       so.created_at,
       o.shipping_address,
       o.order_status,
       o.created_at AS order_created_at
     FROM seller_orders so
     INNER JOIN orders o
       ON so.order_id = o.order_id
     WHERE so.seller_order_id = ?
       AND so.seller_id = ?`,
    [sellerOrderId, sellerId]
  )

  if (orders.length === 0) {
    return null
  }

  const [items] = await pool.execute(
    `SELECT
       oi.order_item_id,
       oi.product_id,
       oi.product_name,
       oi.unit_price,
       oi.quantity,
       oi.subtotal
     FROM order_items oi
     WHERE oi.seller_order_id = ?`,
    [sellerOrderId]
  )

  return {
    ...orders[0],
    items
  }
}

// Update the status of a seller's order

export const updateSellerOrderStatus = async (
  sellerId,
  sellerOrderId,
  newStatus
) => {
  const connection = await pool.getConnection()

  try {
    await connection.beginTransaction()

    // 1. Lock seller order
    const [sellerOrders] = await connection.query(
      `SELECT seller_order_status, order_id
       FROM seller_orders
       WHERE seller_order_id = ? AND seller_id = ?
       FOR UPDATE`,
      [sellerOrderId, sellerId]
    )

    if (sellerOrders.length === 0) {
      throw createOrderError(
        'SELLER_ORDER_NOT_FOUND',
        'Seller order not found'
      )
    }

    const currentStatus = sellerOrders[0].seller_order_status
    const orderId = sellerOrders[0].order_id

    // 2. Validate status transition
    const allowedTransitions = {
      pending: 'processing',
      processing: 'shipped',
      shipped: 'delivered'
    }

    if (allowedTransitions[currentStatus] !== newStatus) {
      throw createOrderError(
        'INVALID_STATUS_TRANSITION',
        'Invalid order status transition'
      )
    }

    // 3. Update seller order
    await connection.query(
      `UPDATE seller_orders
       SET seller_order_status = ?
       WHERE seller_order_id = ? AND seller_id = ?`,
      [newStatus, sellerOrderId, sellerId]
    )

    await createSellerNotification(
      connection,
      sellerId,
      'success',
      'Order Status Updated',
      `Seller order #${sellerOrderId} is now ${newStatus}.`,
      `seller_order_status_${newStatus}`,
      sellerOrderId
    )

    // 4. Get all seller order statuses
    const [allSellerOrders] = await connection.query(
      `SELECT seller_order_status
       FROM seller_orders
       WHERE order_id = ?`,
      [orderId]
    )

    const statuses = allSellerOrders.map(
      item => item.seller_order_status
    )

    // 5. Calculate parent order status
    let parentStatus = 'processing'

    if (statuses.every(status => status === 'cancelled')) {
      parentStatus = 'cancelled'
    } else if (
      statuses.every(status => status === 'delivered')
    ) {
      parentStatus = 'delivered'
    } else if (
      statuses.every(status =>
        ['shipped', 'delivered'].includes(status)
      )
    ) {
      parentStatus = 'shipped'
    }

    // 6. Update main order
    await connection.query(
      `UPDATE orders
       SET order_status = ?
       WHERE order_id = ?`,
      [parentStatus, orderId]
    )

    await connection.commit()

    return {
      success: true,
      message: 'Seller order status updated successfully',
      status: newStatus,
      parentOrderStatus: parentStatus
    }

  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

