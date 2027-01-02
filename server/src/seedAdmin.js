
import dotenv from 'dotenv'
import bcrypt from 'bcryptjs'
import pool from './config/db.js'

dotenv.config()

const createAdmin = async () => {
  try {
    const fullName = 'ShopSphere Admin'
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase()
    const password = process.env.ADMIN_PASSWORD

    if (!email || !password) {
      throw new Error(
        'ADMIN_EMAIL and ADMIN_PASSWORD must be set before creating an admin account'
      )
    }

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
    process.exitCode = 1
  } finally {
    await pool.end()
  }
}

createAdmin()
