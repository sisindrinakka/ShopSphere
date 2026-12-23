
import { getAllCategories } from '../models/categoryModel.js'

export const getCategories = async (req, res, next) => {
  try {
    const categories = await getAllCategories()

    return res.status(200).json({
      success: true,
      totalCategories: categories.length,
      categories
    })
  } catch (error) {
    next(error)
  }
}
