
import dotenv from 'dotenv'
import bcrypt from 'bcryptjs'
import pool from './config/db.js'

dotenv.config()

const createAdmin = async () => {
  try {
    const fullName = 'ShopSphere Admin'
    const email = 'admin@shopsphere.com'
    const password = 'Admin@12345'

    const [existingUsers] = await pool.execute(
      'SELECT user_id FROM users WHERE email = ?',
      [email]
    )

    if (existingUsers.length > 0) {
      console.log('Admin account already exists')
      return
    }

    const passwordHash = await bcrypt.hash(password, 10)

    await pool.execute(
      `INSERT INTO users
       (full_name, email, password_hash, role, seller_status)
       VALUES (?, ?, ?, 'admin', NULL)`,
      [fullName, email, passwordHash]
    )

    console.log('Admin account created successfully!')
  } catch (error) {
    console.error('Admin creation failed:', error.message)
  } finally {
    await pool.end()
  }
}

createAdmin()
