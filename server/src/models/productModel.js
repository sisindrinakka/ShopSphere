
import pool from '../config/db.js'

export const getProducts = async (
  limit,
  offset,
  search,
  minPrice,
  maxPrice,
  sort,
  categoryId
) => {
  const conditions = []
  const values = []

  if (search) {
    conditions.push('product_name LIKE ?')
    values.push(`%${search}%`)
  }

  if (minPrice !== undefined) {
    conditions.push('price >= ?')
    values.push(minPrice)
  }

  if (maxPrice !== undefined) {
    conditions.push('price <= ?')
    values.push(maxPrice)
  }

  if (categoryId !== undefined) {
    conditions.push('category_id = ?')
    values.push(categoryId)
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(' AND ')}`
    : ''

  const sortOptions = {
    newest: 'product_id DESC',
    price_asc: 'price ASC',
    price_desc: 'price DESC'
  }

  const orderBy = sortOptions[sort] || sortOptions.newest

  const [products] = await pool.execute(
    `SELECT *
     FROM products
     ${whereClause}
     ORDER BY ${orderBy}
     LIMIT ? OFFSET ?`,
    [...values, limit, offset]
  )

  return products
}

export const getProductsCount = async (
  search,
  minPrice,
  maxPrice,
  categoryId
) => {
  const conditions = []
  const values = []

  if (search) {
    conditions.push('product_name LIKE ?')
    values.push(`%${search}%`)
  }

  if (minPrice !== undefined) {
    conditions.push('price >= ?')
    values.push(minPrice)
  }

  if (maxPrice !== undefined) {
    conditions.push('price <= ?')
    values.push(maxPrice)
  }

  if (categoryId !== undefined) {
    conditions.push('category_id = ?')
    values.push(categoryId)
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(' AND ')}`
    : ''

  const [rows] = await pool.execute(
    `SELECT COUNT(*) AS total
     FROM products
     ${whereClause}`,
    values
  )

  return rows[0].total
}


export const createProduct = async (
  sellerId,
  categoryId,
  productName,
  description,
  price,
  stockQuantity,
  imageUrl
) => {
  const [result] = await pool.execute(
    `INSERT INTO products (
      seller_id,
      category_id,
      product_name,
      description,
      price,
      stock_quantity,
      image_url
    )
    VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      sellerId,
      categoryId,
      productName,
      description,
      price,
      stockQuantity,
      imageUrl
    ]
  )

  return result.insertId
}


export const getSellerProducts = async (sellerId) => {
  const [products] = await pool.execute(
    `SELECT
      product_id,
      category_id,
      product_name,
      description,
      price,
      stock_quantity,
      image_url,
      is_active,
      created_at
    FROM products
    WHERE seller_id = ?
    ORDER BY created_at DESC`,
    [sellerId]
  )

  return products
}


export const updateProduct = async (
  productId,
  sellerId,
  categoryId,
  productName,
  description,
  price,
  stockQuantity,
  imageUrl
) => {
  const [result] = await pool.execute(
    `UPDATE products
     SET
       category_id = ?,
       product_name = ?,
       description = ?,
       price = ?,
       stock_quantity = ?,
       image_url = ?
     WHERE product_id = ?
     AND seller_id = ?`,
    [
      categoryId,
      productName,
      description,
      price,
      stockQuantity,
      imageUrl,
      productId,
      sellerId
    ]
  )

  return result.affectedRows
}


export const deleteProduct = async (productId, sellerId) => {
  const [result] = await pool.execute(
    `UPDATE products
     SET is_active = FALSE
     WHERE product_id = ?
     AND seller_id = ?
     AND is_active = TRUE`,
    [productId, sellerId]
  )

  return result.affectedRows
}


export const getProductById = async (productId) => {
  const [products] = await pool.execute(
    `SELECT
      product_id,
      seller_id,
      category_id,
      product_name,
      description,
      price,
      stock_quantity,
      image_url,
      created_at
     FROM products
     WHERE product_id = ?
     AND is_active = TRUE`,
    [productId]
  )

  return products[0]
}

