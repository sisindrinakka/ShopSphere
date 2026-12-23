
import pool from '../config/db.js'

export const authorizeApprovedSeller = async (
  req,
  res,
  next
) => {
  try {
    if (req.user.role !== 'seller') {
      return res.status(403).json({
        success: false,
        message: 'Seller access only'
      })
    }

    const [users] = await pool.execute(
      `SELECT seller_status, is_active
       FROM users
       WHERE user_id = ?`,
      [req.user.userId]
    )

    if (users.length === 0 || !users[0].is_active) {
      return res.status(403).json({
        success: false,
        message: 'Account not available'
      })
    }

    if (users[0].seller_status !== 'approved') {
      return res.status(403).json({
        success: false,
        message: 'Your seller account is awaiting admin approval'
      })
    }

    next()
  } catch (error) {
    console.error('Seller authorization error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    })
  }
}
