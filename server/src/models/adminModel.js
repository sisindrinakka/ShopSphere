
import pool from '../config/db.js'

// Get Admin Dashboard Statistics
export const getAdminDashboardStats = async () => {
  const [users] = await pool.execute(`
    SELECT
      COUNT(*) AS total_users,
      SUM(CASE WHEN role = 'customer' THEN 1 ELSE 0 END) AS total_customers,
      SUM(CASE WHEN role = 'seller' THEN 1 ELSE 0 END) AS total_sellers,
      SUM(CASE WHEN role = 'admin' THEN 1 ELSE 0 END) AS total_admins
    FROM users
  `)

  const [sellers] = await pool.execute(`
    SELECT
      SUM(CASE WHEN seller_status = 'approved' THEN 1 ELSE 0 END) AS approved_sellers,
      SUM(CASE WHEN seller_status = 'pending' THEN 1 ELSE 0 END) AS pending_sellers,
      SUM(CASE WHEN seller_status = 'rejected' THEN 1 ELSE 0 END) AS rejected_sellers
    FROM users
    WHERE role = 'seller'
  `)

  const [products] = await pool.execute(`
    SELECT COUNT(*) AS total_products
    FROM products
    WHERE is_active = 1
  `)

  const [orders] = await pool.execute(`
    SELECT
      COUNT(*) AS total_orders,
      SUM(CASE WHEN order_status = 'pending' THEN 1 ELSE 0 END) AS pending_orders,
      SUM(CASE WHEN order_status = 'processing' THEN 1 ELSE 0 END) AS processing_orders,
      SUM(CASE WHEN order_status = 'shipped' THEN 1 ELSE 0 END) AS shipped_orders,
      SUM(CASE WHEN order_status = 'delivered' THEN 1 ELSE 0 END) AS delivered_orders,
      SUM(CASE WHEN order_status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_orders
    FROM orders
  `)

  const [revenue] = await pool.execute(`
    SELECT COALESCE(SUM(total_amount), 0) AS total_revenue
    FROM orders
    WHERE order_status = 'delivered'
  `)

  return {
    ...users[0],
    ...sellers[0],
    ...products[0],
    ...orders[0],
    total_revenue: revenue[0].total_revenue
  }
}

// Get All Users with Pagination and Filtering
export const getAllUsers = async ({
  search = '',
  role = '',
  status = '',
  page = 1,
  limit = 10
}) => {
  const offset = (page - 1) * limit

  let conditions = []
  let values = []

  if (search) {
    conditions.push('(full_name LIKE ? OR email LIKE ?)')
    values.push(`%${search}%`, `%${search}%`)
  }

  if (role && ['customer', 'seller', 'admin'].includes(role)) {
    conditions.push('role = ?')
    values.push(role)
  }

  if (status === 'active' || status === 'inactive') {
    conditions.push('is_active = ?')
    values.push(status === 'active' ? 1 : 0)
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(' AND ')}`
    : ''

  const [users] = await pool.execute(
    `SELECT
       user_id,
       full_name,
       email,
       phone,
       role,
       seller_status,
       is_active,
       created_at
     FROM users
     ${whereClause}
     ORDER BY created_at DESC
     LIMIT ? OFFSET ?`,
    [...values, Number(limit), Number(offset)]
  )

  const [count] = await pool.execute(
    `SELECT COUNT(*) AS total
     FROM users
     ${whereClause}`,
    values
  )

  return {
    users,
    totalUsers: count[0].total,
    currentPage: Number(page),
    totalPages: Math.ceil(count[0].total / limit)
  }
}

// Get All Sellers with Optional Search and Status Filtering
export const getAllSellers = async ({ search = '', status = '' }) => {
  let conditions = ["role = 'seller'"]
  const values = []

  if (search) {
    conditions.push('(full_name LIKE ? OR email LIKE ?)')
    values.push(`%${search}%`, `%${search}%`)
  }

  if (status && ['pending', 'approved', 'rejected'].includes(status)) {
    conditions.push('seller_status = ?')
    values.push(status)
  }

  const whereClause = `WHERE ${conditions.join(' AND ')}`

  const [sellers] = await pool.execute(
    `SELECT
      user_id,
      full_name,
      email,
      phone,
      seller_status,
      is_active,
      created_at
     FROM users
     ${whereClause}
     ORDER BY created_at DESC`,
    values
  )

  return sellers
}

// Update Seller Application Status
export const updateSellerApplication = async (sellerId, status) => {
  const connection = await pool.getConnection()

  try {
    await connection.beginTransaction()

    const [sellers] = await connection.execute(
      `SELECT user_id, seller_status
       FROM users
       WHERE user_id = ? AND role = 'seller'
       FOR UPDATE`,
      [sellerId]
    )

    if (sellers.length === 0) {
      await connection.rollback()
      return { notFound: true }
    }

    if (sellers[0].seller_status !== 'pending') {
      await connection.rollback()
      return { invalidStatus: true }
    }

    await connection.execute(
      `UPDATE users
       SET seller_status = ?
       WHERE user_id = ? AND role = 'seller'`,
      [status, sellerId]
    )

    await connection.commit()

    return {
      success: true,
      sellerId,
      sellerStatus: status
    }
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}



// Get all products from all sellers
export const getAllProducts = async ({ search = '', categoryId = '' }) => {
  const conditions = []
  const values = []

  if (search) {
    conditions.push('(p.product_name LIKE ? OR p.description LIKE ?)')
    values.push(`%${search}%`, `%${search}%`)
  }

  if (categoryId) {
    conditions.push('p.category_id = ?')
    values.push(Number(categoryId))
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(' AND ')}`
    : ''

  const [products] = await pool.execute(
    `SELECT
       p.product_id,
       p.product_name,
       p.description,
       p.price,
       p.stock_quantity,
       p.image_url,
       p.is_active,
       p.created_at,
       p.category_id,
       c.category_name,
       p.seller_id,
       u.full_name AS seller_name,
       u.email AS seller_email
     FROM products p
     JOIN categories c ON p.category_id = c.category_id
     JOIN users u ON p.seller_id = u.user_id
     ${whereClause}
     ORDER BY p.created_at DESC`,
    values
  )

  return products
}

// Update any product
export const updateAnyProduct = async (productId, data) => {
  const {
    product_name,
    description,
    price,
    stock_quantity,
    category_id,
    image_url
  } = data

  const [result] = await pool.execute(
    `UPDATE products
     SET product_name = ?,
         description = ?,
         price = ?,
         stock_quantity = ?,
         category_id = ?,
         image_url = ?
     WHERE product_id = ?`,
    [
      product_name,
      description,
      price,
      stock_quantity,
      category_id,
      image_url,
      productId
    ]
  )

  return result.affectedRows
}

// Soft delete / deactivate product
export const deactivateAnyProduct = async (productId) => {
  const [result] = await pool.execute(
    `UPDATE products
     SET is_active = 0
     WHERE product_id = ? AND is_active = 1`,
    [productId]
  )

  return result.affectedRows
}

export const updateAnyProductStatus = async (productId, isActive) => {
  const [result] = await pool.execute(
    `UPDATE products
     SET is_active = ?
     WHERE product_id = ?`,
    [isActive, productId]
  )

  return result.affectedRows
}


// Get all orders
export const getAllOrders = async ({ search = '', status = '' }) => {
  const conditions = []
  const values = []

  if (search) {
    conditions.push(
      '(CAST(o.order_id AS CHAR) LIKE ? OR u.full_name LIKE ? OR u.email LIKE ?)'
    )
    values.push(`%${search}%`, `%${search}%`, `%${search}%`)
  }

  if (status) {
    conditions.push('o.order_status = ?')
    values.push(status)
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(' AND ')}`
    : ''

  const [orders] = await pool.execute(
    `SELECT
       o.order_id,
       o.user_id,
       u.full_name AS customer_name,
       u.email AS customer_email,
       o.total_amount,
       o.shipping_address,
       o.order_status,
       o.created_at,
       (
         SELECT COUNT(*)
         FROM order_items oi
         JOIN seller_orders so ON oi.seller_order_id = so.seller_order_id
         WHERE so.order_id = o.order_id
       ) AS item_count
     FROM orders o
     JOIN users u ON o.user_id = u.user_id
     ${whereClause}
     ORDER BY o.created_at DESC`,
    values
  )

  return orders
}

// Get individual order details
export const getAdminOrderDetails = async (orderId) => {
  const [orders] = await pool.execute(
    `SELECT
       o.order_id,
       o.user_id,
       u.full_name AS customer_name,
       u.email AS customer_email,
       o.total_amount,
       o.shipping_address,
       o.order_status,
       o.created_at
     FROM orders o
     JOIN users u ON o.user_id = u.user_id
     WHERE o.order_id = ?`,
    [orderId]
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
       oi.subtotal,
       so.seller_id,
       seller.full_name AS seller_name,
       so.seller_order_status
     FROM order_items oi
     JOIN seller_orders so ON oi.seller_order_id = so.seller_order_id
     JOIN users seller ON so.seller_id = seller.user_id
     WHERE so.order_id = ?`,
    [orderId]
  )

  return {
    ...orders[0],
    items
  }
}

// Update overall order status
export const updateAdminOrderStatus = async (orderId, status) => {
  const connection = await pool.getConnection()

  try {
    await connection.beginTransaction()

    // 1. Check whether order exists and lock it
    const [orders] = await connection.query(
      `SELECT order_id, order_status
       FROM orders
       WHERE order_id = ?
       FOR UPDATE`,
      [orderId]
    )

    if (orders.length === 0) {
      throw new Error('ORDER_NOT_FOUND')
    }

    const currentStatus = orders[0].order_status

    // 2. Validate status transition
    const allowedTransitions = {
      pending: ['processing', 'cancelled'],
      processing: ['shipped', 'cancelled'],
      shipped: ['delivered'],
      delivered: [],
      cancelled: []
    }

    if (!allowedTransitions[currentStatus]?.includes(status)) {
      throw new Error('INVALID_ORDER_STATUS_TRANSITION')
    }

    // 3. Update parent order
    await connection.query(
      `UPDATE orders
       SET order_status = ?
       WHERE order_id = ?`,
      [status, orderId]
    )

    // 4. Synchronize all seller orders
    await connection.query(
      `UPDATE seller_orders
       SET seller_order_status = ?
       WHERE order_id = ?`,
      [status, orderId]
    )

    await connection.commit()

    return 1

  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}


export const updateUserAccountStatus = async (userId, isActive) => {
  const [result] = await pool.execute(
    `UPDATE users
     SET is_active = ?
     WHERE user_id = ?
       AND role IN ('customer', 'seller')`,
    [isActive, userId]
  )

  return result.affectedRows
}


 // Create category
export const createAdminCategory = async (categoryName, description) => {
  const [result] = await pool.execute(
    `INSERT INTO categories (category_name, description)
     VALUES (?, ?)`,
    [categoryName, description]
  )

  return result.insertId
}

// Get all categories
export const getAdminCategories = async () => {
  const [categories] = await pool.execute(
    `SELECT category_id, category_name, description, created_at
     FROM categories
     ORDER BY created_at DESC`
  )

  return categories
}

// Update category
export const updateAdminCategory = async (
  categoryId,
  categoryName,
  description
) => {
  const [result] = await pool.execute(
    `UPDATE categories
     SET category_name = ?, description = ?
     WHERE category_id = ?`,
    [categoryName, description, categoryId]
  )

  return result.affectedRows
}

// Delete category only if no products use it
export const deleteAdminCategory = async (categoryId) => {
  const [result] = await pool.execute(
    `DELETE FROM categories
     WHERE category_id = ?
     AND NOT EXISTS (
       SELECT 1
       FROM products
       WHERE products.category_id = categories.category_id
     )`,
    [categoryId]
  )

  return result.affectedRows
}


// 9. Sales Summary Report
export const getSalesSummary = async () => {
  const [rows] = await pool.query(`
    SELECT
      COUNT(*) AS totalOrders,
      COALESCE(SUM(total_amount), 0) AS totalRevenue,
      COALESCE(AVG(total_amount), 0) AS averageOrderValue
    FROM orders
    WHERE order_status = 'delivered'
  `)

  return rows[0]
}

// 10. Monthly Revenue Report
export const getMonthlyRevenue = async (months = 6) => {
  const monthOffset = new Map([
    [3, 2],
    [6, 5],
    [12, 11]
  ]).get(months)

  if (monthOffset === undefined) {
    throw new Error('INVALID_REPORT_MONTHS')
  }

  const [rows] = await pool.execute(`
    SELECT
      DATE_FORMAT(created_at, '%Y-%m') AS month,
      COALESCE(SUM(total_amount), 0) AS revenue,
      COUNT(*) AS totalOrders
    FROM orders
    WHERE order_status = 'delivered'
      AND created_at >= DATE_SUB(
        DATE_FORMAT(CURDATE(), '%Y-%m-01'),
        INTERVAL ${monthOffset} MONTH
      )
    GROUP BY DATE_FORMAT(created_at, '%Y-%m')
    ORDER BY month ASC
  `)

  return rows
}

// 11. Top Selling Products
export const getTopSellingProducts = async () => {
  const [rows] = await pool.query(`
    SELECT
      oi.product_id,
      oi.product_name,
      c.category_name AS category,
      SUM(oi.quantity) AS totalQuantitySold,
      SUM(oi.subtotal) AS totalRevenue
    FROM order_items oi
    JOIN seller_orders so
      ON oi.seller_order_id = so.seller_order_id
    JOIN orders o
      ON so.order_id = o.order_id
    LEFT JOIN products p
      ON p.product_id = oi.product_id
    LEFT JOIN categories c
      ON c.category_id = p.category_id
    WHERE o.order_status = 'delivered'
    GROUP BY oi.product_id, oi.product_name, c.category_name
    ORDER BY totalQuantitySold DESC
    LIMIT 10
  `)

  return rows
}

// 12. Order Statistics Report
export const getOrderStatistics = async () => {
  const [rows] = await pool.query(`
    SELECT
      order_status,
      COUNT(*) AS totalOrders
    FROM orders
    GROUP BY order_status
    ORDER BY order_status
  `)

  return rows
}




