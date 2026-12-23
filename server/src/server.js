
import app from './app.js'
import pool from './config/db.js'
import dotenv from 'dotenv'

dotenv.config()

const PORT = process.env.PORT || 5000

const startServer = async () => {
  try {
    const connection = await pool.getConnection()
    console.log('MySQL Database Connected Successfully!')
    connection.release()

    app.listen(PORT, () => {
      console.log(`ShopSphere server running on port ${PORT}`)
    })
  } catch (error) {
    console.error('Database connection failed:', error.message)
  }
}

startServer()
