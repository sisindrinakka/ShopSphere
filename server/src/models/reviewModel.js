import pool from '../config/db.js'

export const getProductReviews = async (
  productId,
  customerId,
  { page, limit, offset }
) => {
  const [products] = await pool.execute(
    `SELECT product_id
     FROM products
     WHERE product_id = ?
       AND is_active = TRUE`,
    [productId]
  )

  if (products.length === 0) {
    return null
  }

  const [summaryResult, reviewsResult, eligibilityResult] = await Promise.all([
    pool.execute(
      `SELECT
         COUNT(*) AS totalReviews,
         COALESCE(AVG(rating), 0) AS averageRating
       FROM reviews
       WHERE product_id = ?`,
      [productId]
    ),
    pool.execute(
      `SELECT
         r.review_id AS reviewId,
         r.rating,
         r.comment,
         r.created_at AS reviewDate,
         COALESCE(u.full_name, 'Customer') AS customerName
       FROM reviews r
       LEFT JOIN users u
         ON u.user_id = r.user_id
       WHERE r.product_id = ?
       ORDER BY r.created_at DESC, r.review_id DESC
       LIMIT ? OFFSET ?`,
      [productId, limit, offset]
    ),
    pool.execute(
      `SELECT
         EXISTS (
           SELECT 1
           FROM orders o
           INNER JOIN seller_orders so
             ON so.order_id = o.order_id
           INNER JOIN order_items oi
             ON oi.seller_order_id = so.seller_order_id
           WHERE o.user_id = ?
             AND oi.product_id = ?
             AND so.seller_order_status = 'delivered'
         ) AS hasDeliveredPurchase,
         EXISTS (
           SELECT 1
           FROM reviews
           WHERE user_id = ?
             AND product_id = ?
         ) AS hasReviewed`,
      [customerId, productId, customerId, productId]
    ),
  ])

  const summary = summaryResult[0][0]
  const reviews = reviewsResult[0]
  const eligibility = eligibilityResult[0][0]
  const totalReviews = Number(summary.totalReviews || 0)
  const hasReviewed = Number(eligibility.hasReviewed) > 0

  return {
    summary: {
      totalReviews,
      averageRating: Number(Number(summary.averageRating || 0).toFixed(2)),
    },
    reviews: reviews.map((review) => ({
      ...review,
      rating: Number(review.rating),
    })),
    pagination: {
      page,
      limit,
      totalReviews,
      totalPages: Math.ceil(totalReviews / limit),
    },
    canReview:
      Number(eligibility.hasDeliveredPurchase) > 0 && !hasReviewed,
    hasReviewed,
  }
}

export const createProductReview = async (
  customerId,
  productId,
  rating,
  comment
) => {
  const connection = await pool.getConnection()

  try {
    await connection.beginTransaction()

    const [deliveredPurchases] = await connection.execute(
      `SELECT oi.order_item_id
       FROM orders o
       INNER JOIN seller_orders so
         ON so.order_id = o.order_id
       INNER JOIN order_items oi
         ON oi.seller_order_id = so.seller_order_id
       WHERE o.user_id = ?
         AND oi.product_id = ?
         AND so.seller_order_status = 'delivered'
       LIMIT 1`,
      [customerId, productId]
    )

    if (deliveredPurchases.length === 0) {
      await connection.rollback()
      return { status: 'not_eligible' }
    }

    const [result] = await connection.execute(
      `INSERT INTO reviews (user_id, product_id, rating, comment)
       VALUES (?, ?, ?, ?)`,
      [customerId, productId, rating, comment]
    )

    await connection.commit()

    return {
      status: 'created',
      reviewId: result.insertId,
    }
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

export const getSellerReviews = async (
  sellerId,
  { page, limit, offset, rating, productId, sort }
) => {
  const conditions = ['p.seller_id = ?']
  const values = [sellerId]

  if (rating !== undefined) {
    conditions.push('r.rating = ?')
    values.push(rating)
  }

  if (productId !== undefined) {
    conditions.push('p.product_id = ?')
    values.push(productId)
  }

  const whereClause = conditions.join(' AND ')
  const orderBy = sort === 'oldest'
    ? 'r.created_at ASC, r.review_id ASC'
    : 'r.created_at DESC, r.review_id DESC'

  const [[countRow], [reviews]] = await Promise.all([
    pool.execute(
      `SELECT COUNT(*) AS totalReviews
       FROM reviews r
       INNER JOIN products p
         ON p.product_id = r.product_id
       WHERE ${whereClause}`,
      values
    ),
    pool.execute(
      `SELECT
         r.review_id AS reviewId,
         r.rating,
         r.comment AS reviewText,
         r.created_at AS reviewDate,
         p.product_id AS productId,
         p.product_name AS productName,
         u.full_name AS customerName
       FROM reviews r
       INNER JOIN products p
         ON p.product_id = r.product_id
       LEFT JOIN users u
         ON u.user_id = r.user_id
       WHERE ${whereClause}
       ORDER BY ${orderBy}
       LIMIT ? OFFSET ?`,
      [...values, limit, offset]
    )
  ])

  const totalReviews = Number(countRow[0].totalReviews || 0)

  return {
    reviews: reviews.map((review) => ({
      ...review,
      rating: Number(review.rating),
    })),
    pagination: {
      page,
      limit,
      totalReviews,
      totalPages: Math.ceil(totalReviews / limit),
    },
  }
}

export const getSellerReviewSummary = async (sellerId) => {
  const [[summaryRows], [distributionRows], [products]] = await Promise.all([
    pool.execute(
      `SELECT
         COUNT(r.review_id) AS totalReviews,
         COALESCE(AVG(r.rating), 0) AS averageRating
       FROM products p
       LEFT JOIN reviews r
         ON r.product_id = p.product_id
       WHERE p.seller_id = ?`,
      [sellerId]
    ),
    pool.execute(
      `SELECT
         r.rating,
         COUNT(*) AS reviewCount
       FROM reviews r
       INNER JOIN products p
         ON p.product_id = r.product_id
       WHERE p.seller_id = ?
       GROUP BY r.rating`,
      [sellerId]
    ),
    pool.execute(
      `SELECT
         p.product_id AS productId,
         p.product_name AS productName,
         COUNT(r.review_id) AS totalReviews,
         COALESCE(AVG(r.rating), 0) AS averageRating
       FROM products p
       LEFT JOIN reviews r
         ON r.product_id = p.product_id
       WHERE p.seller_id = ?
       GROUP BY p.product_id, p.product_name
       ORDER BY p.product_name ASC, p.product_id ASC`,
      [sellerId]
    )
  ])

  const ratingCounts = new Map(
    distributionRows.map((row) => [
      Number(row.rating),
      Number(row.reviewCount),
    ])
  )
  const totalReviews = Number(summaryRows[0].totalReviews || 0)

  return {
    totalReviews,
    averageRating: Number(Number(summaryRows[0].averageRating || 0).toFixed(2)),
    ratingDistribution: [1, 2, 3, 4, 5].map((rating) => ({
      rating,
      count: ratingCounts.get(rating) || 0,
    })),
    products: products.map((product) => ({
      ...product,
      totalReviews: Number(product.totalReviews || 0),
      averageRating: Number(Number(product.averageRating || 0).toFixed(2)),
    })),
  }
}
