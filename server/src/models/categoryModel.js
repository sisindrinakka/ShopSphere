
import pool from '../config/db.js'

// GET ALL ACTIVE CATEGORIES
export const getAllCategories = async () => {
  const [categories] = await pool.execute(
    `SELECT
      category_id,
      category_name,
      description
     FROM categories
     ORDER BY category_name ASC`
  )

  return categories
}
