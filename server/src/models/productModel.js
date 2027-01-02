
import { randomUUID } from 'node:crypto'
import pool from '../config/db.js'
import { createSellerNotification } from './notificationModel.js'

export const getProducts = async (
  limit,
  offset,
  search,
  minPrice,
  maxPrice,
  sort,
  categoryId
) => {
  const conditions = ['is_active = TRUE']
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
  const conditions = ['is_active = TRUE']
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
  const connection = await pool.getConnection()

  try {
    await connection.beginTransaction()

    const [existing] = await connection.execute(
      `SELECT product_name, stock_quantity
       FROM products
       WHERE product_id = ?
         AND seller_id = ?
       FOR UPDATE`,
      [productId, sellerId]
    )

    if (existing.length === 0) {
      await connection.rollback()
      return 0
    }

    const previousStock = Number(existing[0].stock_quantity)
    const nextStock = Number(stockQuantity)
    const [result] = await connection.execute(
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
        nextStock,
        imageUrl,
        productId,
        sellerId
      ]
    )

    if (result.affectedRows !== 1) {
      await connection.rollback()
      return 0
    }

    if (previousStock !== 0 && nextStock === 0) {
      await createSellerNotification(
        connection,
        sellerId,
        'stock',
        'Out of Stock',
        `${existing[0].product_name} is now out of stock.`,
        'product_out_stock',
        productId,
        randomUUID()
      )
    } else if (
      previousStock >= 5 &&
      nextStock > 0 &&
      nextStock < 5
    ) {
      await createSellerNotification(
        connection,
        sellerId,
        'stock',
        'Low Stock Alert',
        `${existing[0].product_name} has ${nextStock} unit${nextStock === 1 ? '' : 's'} remaining.`,
        'product_low_stock',
        productId,
        randomUUID()
      )
    } else if (
      (previousStock === 0 || previousStock < 5) &&
      nextStock >= 5
    ) {
      await createSellerNotification(
        connection,
        sellerId,
        'stock',
        'Stock Restored',
        `${existing[0].product_name} has been restocked to ${nextStock} units.`,
        'product_restock',
        productId,
        randomUUID()
      )
    }

    await connection.commit()
    return result.affectedRows
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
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

export const reactivateProduct = async (productId, sellerId) => {
  const [inactiveProduct] = await pool.execute(
    `SELECT product_id
     FROM products
     WHERE product_id = ?
       AND seller_id = ?
       AND is_active = FALSE`,
    [productId, sellerId]
  )

  if (inactiveProduct.length === 0) {
    return { status: 'not_inactive_or_not_owned' }
  }

  const [result] = await pool.execute(
    `UPDATE products
     SET is_active = TRUE
     WHERE product_id = ?
       AND seller_id = ?
       AND is_active = FALSE`,
    [productId, sellerId]
  )

  if (result.affectedRows !== 1) {
    return { status: 'not_inactive_or_not_owned' }
  }

  return { status: 'reactivated' }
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

