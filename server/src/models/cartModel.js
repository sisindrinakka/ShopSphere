import pool from '../config/db.js'

// Add a product to the user's cart
export const addToCart = async (userId, productId, quantity) => {
  // Check whether product exists and is active
  const [products] = await pool.execute(
    `SELECT product_id, product_name, price, stock_quantity
     FROM products
     WHERE product_id = ? AND is_active = TRUE`,
    [productId]
  )

  if (products.length === 0) {
    const error = new Error('Product not found')
    error.statusCode = 404
    throw error
  }

  const product = products[0]

  // Check existing cart item
  const [cartItems] = await pool.execute(
    `SELECT cart_item_id, quantity
     FROM cart_items
     WHERE user_id = ? AND product_id = ?`,
    [userId, productId]
  )

  const existingQuantity = cartItems.length
    ? cartItems[0].quantity
    : 0

  const newQuantity = existingQuantity + quantity

  // Check available stock
  if (newQuantity > product.stock_quantity) {
    const error = new Error('Insufficient product stock')
    error.statusCode = 400
    throw error
  }

  let cartItemId

  if (cartItems.length > 0) {
    await pool.execute(
      `UPDATE cart_items
       SET quantity = ?
       WHERE cart_item_id = ?`,
      [newQuantity, cartItems[0].cart_item_id]
    )

    cartItemId = cartItems[0].cart_item_id
  } else {
    const [result] = await pool.execute(
      `INSERT INTO cart_items (user_id, product_id, quantity)
       VALUES (?, ?, ?)`,
      [userId, productId, quantity]
    )

    cartItemId = result.insertId
  }

  return {
    cartItemId,
    productId,
    productName: product.product_name,
    price: product.price,
    quantity: newQuantity
  }
}

// Fetch all cart items for a user
export const getCartItems = async (userId) => {
  const [items] = await pool.execute(
    `SELECT
      ci.cart_item_id,
      ci.product_id,
      ci.quantity,
      ci.added_at,
      p.product_name,
      p.description,
      p.price,
      p.image_url,
      p.stock_quantity
     FROM cart_items ci
     JOIN products p
       ON ci.product_id = p.product_id
     WHERE ci.user_id = ?
       AND p.is_active = TRUE
     ORDER BY ci.added_at DESC`,
    [userId]
  )

  return items
}

// Update the quantity of a cart item for a user
export const updateCartQuantity = async (
  userId,
  cartItemId,
  quantity
) => {
  // Find cart item belonging to this customer
  const [items] = await pool.execute(
    `SELECT
      ci.cart_item_id,
      p.stock_quantity,
      p.is_active
     FROM cart_items ci
     JOIN products p
       ON ci.product_id = p.product_id
     WHERE ci.cart_item_id = ?
       AND ci.user_id = ?`,
    [cartItemId, userId]
  )

  if (items.length === 0) {
    return { status: 'not_found' }
  }

  const item = items[0]

  if (!item.is_active) {
    return { status: 'inactive' }
  }

  if (quantity > item.stock_quantity) {
    return { status: 'insufficient_stock' }
  }

  await pool.execute(
    `UPDATE cart_items
     SET quantity = ?
     WHERE cart_item_id = ?
       AND user_id = ?`,
    [quantity, cartItemId, userId]
  )

  return { status: 'success' }
}

// Remove a cart item for a user
export const removeCartItem = async (userId, cartItemId) => {
  const [result] = await pool.execute(
    `DELETE FROM cart_items
     WHERE cart_item_id = ?
     AND user_id = ?`,
    [cartItemId, userId]
  )

  return result.affectedRows
}