
import { body, param, validationResult } from 'express-validator'

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req)

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    })
  }

  next()
}

// Add product to wishlist
export const addWishlistValidation = [
  body('productId')
    .notEmpty()
    .withMessage('Product ID is required')
    .isInt({ min: 1 })
    .withMessage('Product ID must be a positive integer')
    .toInt(),

  handleValidationErrors
]

// Validate wishlist item ID for deletion
export const deleteWishlistValidation = [
  param('wishlistItemId')
    .isInt({ min: 1 })
    .withMessage('Invalid wishlist item ID')
    .toInt(),

  handleValidationErrors
]
