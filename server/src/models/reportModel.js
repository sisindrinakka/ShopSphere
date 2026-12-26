import pool from '../config/db.js'

const MAX_CUSTOM_RANGE_DAYS = 366

const parseIsoDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) {
    return null
  }

  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null
  }

  return date
}

const normalizeDateRange = (range, from, to) => {
  const now = new Date()
  let start
  let end

  if (range === 'today') {
    start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59)
  } else if (range === '7days') {
    start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6)
    end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59)
  } else if (range === '30days') {
    start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29)
    end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59)
  } else if (range === 'month') {
    start = new Date(now.getFullYear(), now.getMonth(), 1)
    end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59)
  } else if (range === 'custom') {
    start = parseIsoDate(from)
    end = parseIsoDate(to)

    if (start && end) {
      end.setHours(23, 59, 59, 999)
    }
  }

  if (!start || !end || Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) {
    return null
  }

  const inclusiveDays =
    Math.floor((end.getTime() - start.getTime()) / 86400000) + 1

  if (range === 'custom' && inclusiveDays > MAX_CUSTOM_RANGE_DAYS) {
    const error = new Error('CUSTOM_DATE_RANGE_TOO_LONG')
    error.customRangeTooLong = true
    throw error
  }

  const toSqlDateTime = (date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`

  return {
    start: toSqlDateTime(start),
    end: toSqlDateTime(end),
  }
}

export const getSellerReports = async (sellerId, range, from, to) => {
  const dateRange = normalizeDateRange(range, from, to)
  if (!dateRange) {
    const error = new Error('INVALID_DATE_RANGE')
    throw error
  }

  const [productStats] = await pool.execute(
    `SELECT
       COUNT(*) AS totalProducts
     FROM products
     WHERE seller_id = ?`,
    [sellerId]
  )

  const [productsSoldStats] = await pool.execute(
    `SELECT
       COALESCE(SUM(oi.quantity), 0) AS productsSold
     FROM seller_orders so
     JOIN order_items oi
       ON oi.seller_order_id = so.seller_order_id
     WHERE so.seller_id = ?
       AND so.created_at >= ?
       AND so.created_at <= ?
       AND so.seller_order_status = 'delivered'`,
    [sellerId, dateRange.start, dateRange.end]
  )

  const [summary] = await pool.execute(
    `SELECT
       COUNT(*) AS totalOrders,
       SUM(CASE WHEN seller_order_status = 'delivered' THEN 1 ELSE 0 END) AS deliveredOrders,
       SUM(CASE WHEN seller_order_status = 'pending' THEN 1 ELSE 0 END) AS pendingOrders,
       SUM(CASE WHEN seller_order_status = 'cancelled' THEN 1 ELSE 0 END) AS cancelledOrders,
       COALESCE(SUM(
         CASE WHEN seller_order_status = 'delivered' THEN subtotal ELSE 0 END
       ), 0) AS totalRevenue
     FROM seller_orders
     WHERE seller_id = ?
       AND created_at >= ?
       AND created_at <= ?`,
    [sellerId, dateRange.start, dateRange.end]
  )

  const [dailySales] = await pool.execute(
    `SELECT
       DATE_FORMAT(so.created_at, '%Y-%m-%d') AS salesDate,
       COUNT(*) AS orderCount,
       COALESCE(SUM(
         CASE WHEN so.seller_order_status = 'delivered' THEN so.subtotal ELSE 0 END
       ), 0) AS revenue
     FROM seller_orders so
     WHERE so.seller_id = ?
       AND so.created_at >= ?
       AND so.created_at <= ?
     GROUP BY DATE_FORMAT(so.created_at, '%Y-%m-%d')
     ORDER BY salesDate ASC`,
    [sellerId, dateRange.start, dateRange.end]
  )

  const [topProducts] = await pool.execute(
    `SELECT
       oi.product_id,
       oi.product_name,
       SUM(oi.quantity) AS quantitySold,
       COALESCE(SUM(
         CASE WHEN so.seller_order_status = 'delivered' THEN oi.subtotal ELSE 0 END
       ), 0) AS revenue
     FROM seller_orders so
     JOIN order_items oi
       ON oi.seller_order_id = so.seller_order_id
     WHERE so.seller_id = ?
       AND so.created_at >= ?
       AND so.created_at <= ?
       AND so.seller_order_status = 'delivered'
     GROUP BY oi.product_id, oi.product_name
     ORDER BY quantitySold DESC, revenue DESC
     LIMIT 10`,
    [sellerId, dateRange.start, dateRange.end]
  )

  const [monthlySales] = await pool.execute(
    `SELECT
       DATE_FORMAT(so.created_at, '%Y-%m') AS salesMonth,
       COUNT(*) AS orderCount,
       COALESCE(SUM(
         CASE WHEN so.seller_order_status = 'delivered' THEN so.subtotal ELSE 0 END
       ), 0) AS revenue
     FROM seller_orders so
     WHERE so.seller_id = ?
       AND so.created_at >= ?
       AND so.created_at <= ?
       AND so.seller_order_status = 'delivered'
     GROUP BY DATE_FORMAT(so.created_at, '%Y-%m')
     ORDER BY salesMonth ASC`,
    [sellerId, dateRange.start, dateRange.end]
  )

  const dailySalesMap = new Map(
    dailySales.map((row) => [
      String(row.salesDate),
      {
        orderCount: Number(row.orderCount),
        revenue: Number(row.revenue),
      },
    ])
  )

  const filledDailySales = []
  const cursor = new Date(`${dateRange.start.slice(0, 10)}T00:00:00`)
  const endDate = new Date(`${dateRange.end.slice(0, 10)}T00:00:00`)

  while (cursor <= endDate) {
    const dateKey =
      `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(cursor.getDate()).padStart(2, '0')}`
    const sales = dailySalesMap.get(dateKey) || {
      orderCount: 0,
      revenue: 0,
    }

    filledDailySales.push({
      date: dateKey,
      orderCount: sales.orderCount,
      revenue: sales.revenue,
    })
    cursor.setDate(cursor.getDate() + 1)
  }

  return {
    summary: {
      totalProducts: Number(productStats[0].totalProducts || 0),
      productsSold: Number(productsSoldStats[0].productsSold || 0),
      totalOrders: Number(summary[0].totalOrders || 0),
      deliveredOrders: Number(summary[0].deliveredOrders || 0),
      pendingOrders: Number(summary[0].pendingOrders || 0),
      cancelledOrders: Number(summary[0].cancelledOrders || 0),
      totalRevenue: Number(summary[0].totalRevenue || 0),
    },
    dailySales: filledDailySales,
    monthlySales: monthlySales.map((row) => ({
      month: row.salesMonth,
      orderCount: Number(row.orderCount),
      revenue: Number(row.revenue),
    })),
    topProducts: topProducts.map((row) => ({
      productId: row.product_id,
      productName: row.product_name,
      quantitySold: Number(row.quantitySold),
      revenue: Number(row.revenue),
    })),
  }
}
