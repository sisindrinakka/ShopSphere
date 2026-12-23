
import pool from '../config/db.js'


export const findUserByEmail = async (email) => {
  const [rows] = await pool.execute(
    `SELECT
      user_id,
      full_name,
      email,
      password_hash,
      role,
      seller_status,
      is_active
     FROM users
     WHERE email = ?`,
    [email]
  )

  return rows[0]
}


export const createUser = async (
  fullName,
  email,
  passwordHash,
  role,
  sellerStatus
) => {
  const [result] = await pool.execute(
    `INSERT INTO users
      (full_name, email, password_hash, role, seller_status)
     VALUES (?, ?, ?, ?, ?)`,
    [fullName, email, passwordHash, role, sellerStatus]
  )

  return result.insertId
}
