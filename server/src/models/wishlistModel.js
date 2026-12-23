import pool from '../config/db.js'

// Add product to wishlist
export const addToWishlist = async (userId, productId) => {
  // Check whether product exists and is active
  const [products] = await pool.execute(
    `SELECT product_id, product_name
     FROM products
     WHERE product_id = ?
     AND is_active = TRUE`,
    [productId]
  )

  if (products.length === 0) {
    const error = new Error('Product not found')
    error.statusCode = 404
    throw error
  }

  // Check whether product is already in wishlist
  const [existingItems] = await pool.execute(
    `SELECT wishlist_item_id
     FROM wishlist_items
     WHERE user_id = ?
     AND product_id = ?`,
    [userId, productId]
  )

  if (existingItems.length > 0) {
    const error = new Error('Product already exists in wishlist')
    error.statusCode = 409
    throw error
  }

  // Insert product into wishlist
  const [result] = await pool.execute(
    `INSERT INTO wishlist_items (user_id, product_id)
     VALUES (?, ?)`,
    [userId, productId]
  )

  return {
    wishlistItemId: result.insertId,
    productId,
    productName: products[0].product_name
  }
}

// Get customer's wishlist
export const getWishlist = async (userId) => {
  const [items] = await pool.execute(
    `SELECT
      wi.wishlist_item_id,
      wi.product_id,
      wi.added_at,
      p.product_name,
      p.description,
      p.price,
      p.image_url,
      p.stock_quantity
     FROM wishlist_items wi
     JOIN products p
       ON wi.product_id = p.product_id
     WHERE wi.user_id = ?
     AND p.is_active = TRUE
     ORDER BY wi.added_at DESC`,
    [userId]
  )

  return items
}

// Remove product from wishlist
export const removeFromWishlist = async (
  userId,
  wishlistItemId
) => {
  const [result] = await pool.execute(
    `DELETE FROM wishlist_items
     WHERE wishlist_item_id = ?
     AND user_id = ?`,
    [wishlistItemId, userId]
  )

  return result.affectedRows
}