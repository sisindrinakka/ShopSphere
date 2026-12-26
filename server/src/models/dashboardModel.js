import pool from '../config/db.js'

export const getSellerDashboardStats = async (sellerId) => {
  const [productStats] = await pool.execute(
    `SELECT
       COUNT(*) AS totalProducts,
       SUM(CASE WHEN is_active = TRUE THEN 1 ELSE 0 END) AS activeProducts,
       SUM(CASE WHEN is_active = FALSE THEN 1 ELSE 0 END) AS inactiveProducts
     FROM products
     WHERE seller_id = ?`,
    [sellerId]
  )

  const [orderStats] = await pool.execute(
    `SELECT
       COUNT(*) AS totalOrders,
       SUM(CASE WHEN seller_order_status = 'pending' THEN 1 ELSE 0 END) AS pendingOrders,
       COALESCE(SUM(
         CASE
           WHEN seller_order_status = 'delivered' THEN subtotal
           ELSE 0
         END
       ), 0) AS totalRevenue
     FROM seller_orders
     WHERE seller_id = ?`,
    [sellerId]
  )

  const [recentOrders] = await pool.execute(
    `SELECT
       so.seller_order_id,
       so.order_id,
       so.subtotal,
       so.seller_order_status,
       so.created_at,
       oi.product_name,
       oi.quantity
     FROM seller_orders so
     JOIN order_items oi
       ON oi.seller_order_id = so.seller_order_id
     JOIN (
       SELECT seller_order_id
       FROM seller_orders
       WHERE seller_id = ?
       ORDER BY created_at DESC, seller_order_id DESC
       LIMIT 5
     ) recent
       ON recent.seller_order_id = so.seller_order_id
     WHERE so.seller_id = ?
     ORDER BY so.created_at DESC, so.seller_order_id DESC, oi.order_item_id ASC`,
    [sellerId, sellerId]
  )

  const recentOrderMap = new Map()
  recentOrders.forEach((row) => {
    if (!recentOrderMap.has(row.seller_order_id)) {
      recentOrderMap.set(row.seller_order_id, {
        sellerOrderId: row.seller_order_id,
        orderId: row.order_id,
        subtotal: row.subtotal,
        status: row.seller_order_status,
        createdAt: row.created_at,
        products: [],
      })
    }

    recentOrderMap.get(row.seller_order_id).products.push({
      productName: row.product_name,
      quantity: row.quantity,
    })
  })

  return {
    totalProducts: Number(productStats[0].totalProducts || 0),
    activeProducts: Number(productStats[0].activeProducts || 0),
    inactiveProducts: Number(productStats[0].inactiveProducts || 0),
    totalOrders: Number(orderStats[0].totalOrders || 0),
    pendingOrders: Number(orderStats[0].pendingOrders || 0),
    totalRevenue: Number(orderStats[0].totalRevenue || 0),
    recentOrders: Array.from(recentOrderMap.values()).slice(0, 5),
  }
}
