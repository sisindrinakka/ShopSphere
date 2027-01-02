
import crypto from 'crypto'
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
      is_active,
      token_version
     FROM users
     WHERE email = ?`,
    [email]
  )

  return rows[0]
}

export const getUserAuthStatusById = async (userId) => {
  const [rows] = await pool.execute(
    `SELECT role, is_active, token_version
     FROM users
     WHERE user_id = ?`,
    [userId]
  )

  return rows[0]
}

export const getUserProfileById = async (userId) => {
  const [rows] = await pool.execute(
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
     WHERE user_id = ?`,
    [userId]
  )

  return rows[0]
}

export const getUserPasswordHashById = async (userId) => {
  const [rows] = await pool.execute(
    `SELECT password_hash
     FROM users
     WHERE user_id = ?`,
    [userId]
  )

  return rows[0]
}

export const updateUserPasswordHashById = async (userId, passwordHash) => {
  const connection = await pool.getConnection()

  try {
    await connection.beginTransaction()

    const [result] = await connection.execute(
      `UPDATE users
       SET password_hash = ?,
           token_version = token_version + 1
       WHERE user_id = ?`,
      [passwordHash, userId]
    )

    if (result.affectedRows !== 1) {
      await connection.rollback()
      return null
    }

    const [users] = await connection.execute(
      `SELECT token_version
       FROM users
       WHERE user_id = ?`,
      [userId]
    )

    await connection.commit()
    return Number(users[0].token_version)
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

export const updateUserProfileById = async (
  userId,
  fullName,
  phone
) => {
  const [result] = await pool.execute(
    `UPDATE users
     SET full_name = ?,
         phone = ?
     WHERE user_id = ?
       AND role = 'seller'`,
    [fullName, phone || null, userId]
  )

  return result.affectedRows
}


export const createUser = async (
  fullName,
  email,
  passwordHash,
  role,
  sellerStatus,
  phone = null
) => {
  const connection = await pool.getConnection()

  try {
    await connection.beginTransaction()
    const [result] = await connection.execute(
      `INSERT INTO users
        (full_name, email, password_hash, role, seller_status, phone)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [fullName, email, passwordHash, role, sellerStatus, phone]
    )

    if (role === 'customer' || role === 'seller') {
      const type = role === 'seller'
        ? 'seller_registration'
        : 'customer_registration'
      const title = role === 'seller'
        ? 'New Seller Registration'
        : 'New Customer Registration'
      const message = role === 'seller'
        ? 'A new seller has registered and is awaiting review.'
        : 'A new customer has registered on ShopSphere.'

      await connection.execute(
        `INSERT IGNORE INTO admin_notifications
         (type, title, message, reference_type, reference_id)
         VALUES (?, ?, ?, 'user', ?)`,
        [type, title, message, result.insertId]
      )
    }

    await connection.commit()
    return result.insertId
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

export const createPasswordResetOtp = async (
  userId,
  otpHash,
  expiresAt,
  resendAvailableAt
) => {
  const connection = await pool.getConnection()

  try {
    await connection.beginTransaction()
    await connection.execute(
      `UPDATE password_reset_tokens
       SET used_at = CURRENT_TIMESTAMP,
           verified_at = NULL,
           verification_token_hash = NULL
       WHERE user_id = ?`,
      [userId]
    )
    await connection.execute(
      `INSERT INTO password_reset_tokens
       (user_id, otp_hash, expires_at, attempts, resend_available_at)
       VALUES (?, ?, ?, 0, ?)`,
      [userId, otpHash, expiresAt, resendAvailableAt]
    )
    await connection.commit()
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

export const getPasswordResetStatus = async (userId) => {
  const [tokens] = await pool.execute(
    `SELECT resend_available_at, expires_at, attempts, used_at
     FROM password_reset_tokens
     WHERE user_id = ?
       AND used_at IS NULL
     ORDER BY created_at DESC
     LIMIT 1`,
    [userId]
  )

  return tokens[0] || null
}

export const verifyPasswordResetOtp = async (
  userId,
  otpHash,
  verificationTokenHash,
  verificationExpiresAt
) => {
  const connection = await pool.getConnection()

  try {
    await connection.beginTransaction()

    const [tokens] = await connection.execute(
      `SELECT reset_token_id, otp_hash, attempts
       FROM password_reset_tokens
       WHERE user_id = ?
         AND used_at IS NULL
         AND expires_at > CURRENT_TIMESTAMP
       FOR UPDATE`,
      [userId]
    )

    if (tokens.length === 0) {
      await connection.rollback()
      return { status: 'invalid' }
    }

    const token = tokens[0]
    if (token.attempts >= 5) {
      await connection.rollback()
      return { status: 'attempts_exceeded' }
    }

    const storedHash = Buffer.from(token.otp_hash, 'hex')
    const submittedHash = Buffer.from(otpHash, 'hex')
    const otpMatches =
      storedHash.length === submittedHash.length &&
      crypto.timingSafeEqual(storedHash, submittedHash)

    if (!otpMatches) {
      await connection.execute(
        `UPDATE password_reset_tokens
         SET attempts = attempts + 1
         WHERE reset_token_id = ?`,
        [token.reset_token_id]
      )
      await connection.commit()
      return {
        status: 'incorrect',
        attemptsRemaining: Math.max(0, 5 - (token.attempts + 1))
      }
    }

    await connection.execute(
      `UPDATE password_reset_tokens
       SET verified_at = CURRENT_TIMESTAMP,
           verification_token_hash = ?,
           verification_expires_at = ?
       WHERE reset_token_id = ?`,
      [verificationTokenHash, verificationExpiresAt, token.reset_token_id]
    )

    await connection.commit()
    return { status: 'success' }
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

export const resetPasswordWithVerificationToken = async (
  verificationTokenHash,
  passwordHash
) => {
  const connection = await pool.getConnection()

  try {
    await connection.beginTransaction()

    const [tokens] = await connection.execute(
      `SELECT reset_token_id, user_id
       FROM password_reset_tokens
       WHERE verification_token_hash = ?
         AND used_at IS NULL
         AND verified_at IS NOT NULL
         AND verification_expires_at > CURRENT_TIMESTAMP
       FOR UPDATE`,
      [verificationTokenHash]
    )

    if (tokens.length === 0) {
      await connection.rollback()
      return { status: 'invalid' }
    }

    const { reset_token_id: resetTokenId, user_id: userId } = tokens[0]
    const [result] = await connection.execute(
      `UPDATE users
       SET password_hash = ?,
           token_version = token_version + 1
       WHERE user_id = ?`,
      [passwordHash, userId]
    )

    if (result.affectedRows !== 1) {
      await connection.rollback()
      return { status: 'invalid' }
    }

    await connection.execute(
      `UPDATE password_reset_tokens
       SET used_at = CURRENT_TIMESTAMP
       WHERE reset_token_id = ? OR user_id = ?`,
      [resetTokenId, userId]
    )

    await connection.commit()
    return { status: 'success', userId }
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}
