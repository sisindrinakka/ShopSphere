import dotenv from 'dotenv'
import bcrypt from 'bcryptjs'
import pool from './src/config/db.js'

dotenv.config()

const resetPassword = async () => {
  try {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
    const newPassword = process.env.ADMIN_PASSWORD

    if (!email || !newPassword) {
      throw new Error(
        'ADMIN_EMAIL and ADMIN_PASSWORD must be set before resetting an admin password'
      )
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10)

    const [result] = await pool.execute(
      `UPDATE users
       SET password_hash = ?
       WHERE email = ? AND role = 'admin'`,
      [hashedPassword, email]
    )

    console.log('Updated rows:', result.affectedRows)
    console.log('Admin password reset successfully')
  } catch (error) {
    console.error(error)
    process.exitCode = 1
  } finally {
    await pool.end()
  }
}

resetPassword()