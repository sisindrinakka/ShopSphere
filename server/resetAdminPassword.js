import bcrypt from 'bcrypt'
import pool from './src/config/db.js'

const resetPassword = async () => {
  try {
    const newPassword = 'Admin@123'

    const hashedPassword = await bcrypt.hash(newPassword, 10)

    const [result] = await pool.execute(
      `UPDATE users
       SET password = ?
       WHERE email = ? AND role = 'admin'`,
      [hashedPassword, 'admin@shopsphere.com']
    )

    console.log('Updated rows:', result.affectedRows)
    console.log('Admin password reset successfully')
  } catch (error) {
    console.error(error)
  } finally {
    await pool.end()
  }
}

resetPassword()