
import pool from '../config/db.js'

// Add customer address
export const addAddress = async (userId, addressData) => {
  const {
    recipient_name,
    phone,
    address_line1,
    address_line2,
    city,
    state,
    postal_code,
    country = 'India',
    address_type = 'home',
    is_default = false
  } = addressData

  const connection = await pool.getConnection()

  try {
    await connection.beginTransaction()

    if (is_default) {
      await connection.execute(
        `UPDATE addresses
         SET is_default = FALSE
         WHERE user_id = ?`,
        [userId]
      )
    }

    const [result] = await connection.execute(
      `INSERT INTO addresses
       (
         user_id,
         recipient_name,
         phone,
         address_line1,
         address_line2,
         city,
         state,
         postal_code,
         country,
         address_type,
         is_default
       )
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        recipient_name,
        phone,
        address_line1,
        address_line2 || null,
        city,
        state,
        postal_code,
        country,
        address_type,
        is_default ? 1 : 0
      ]
    )

    await connection.commit()

    return result.insertId
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

// Get customer's addresses
export const getAddresses = async (userId) => {
  const [addresses] = await pool.execute(
    `SELECT *
     FROM addresses
     WHERE user_id = ?
     ORDER BY is_default DESC, created_at DESC`,
    [userId]
  )

  return addresses
}

// Update customer address
export const updateAddress = async (userId, addressId, addressData) => {
  const {
    recipient_name,
    phone,
    address_line1,
    address_line2,
    city,
    state,
    postal_code,
    country = 'India'
  } = addressData

  const [existingAddress] = await pool.execute(
    `SELECT address_id
     FROM addresses
     WHERE address_id = ?
       AND user_id = ?`,
    [addressId, userId]
  )

  if (existingAddress.length === 0) {
    return false
  }

  await pool.execute(
    `UPDATE addresses
     SET recipient_name = ?,
         phone = ?,
         address_line1 = ?,
         address_line2 = ?,
         city = ?,
         state = ?,
         postal_code = ?,
         country = ?
     WHERE address_id = ?
       AND user_id = ?`,
    [
      recipient_name,
      phone,
      address_line1,
      address_line2 || null,
      city,
      state,
      postal_code,
      country,
      addressId,
      userId
    ]
  )

  return true
}

// Delete customer address
export const deleteAddress = async (userId, addressId) => {
  const [result] = await pool.execute(
    `DELETE FROM addresses
     WHERE address_id = ?
       AND user_id = ?`,
    [addressId, userId]
  )

  return result.affectedRows
}
