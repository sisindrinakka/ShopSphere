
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

// Add product to cart
export const addCartValidation = [
  body('productId')
    .notEmpty()
    .withMessage('Product ID is required')
    .isInt({ min: 1 })
    .withMessage('Product ID must be a positive integer')
    .toInt(),

  body('quantity')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Quantity must be a positive integer')
    .toInt(),

  handleValidationErrors
]

// Update cart quantity
export const updateCartValidation = [
  param('cartItemId')
    .isInt({ min: 1 })
    .withMessage('Invalid cart item ID')
    .toInt(),

  body('quantity')
    .notEmpty()
    .withMessage('Quantity is required')
    .isInt({ min: 1 })
    .withMessage('Quantity must be a positive integer')
    .toInt(),

  handleValidationErrors
]

// Validate cart item ID for deletion
export const deleteCartValidation = [
  param('cartItemId')
    .isInt({ min: 1 })
    .withMessage('Invalid cart item ID')
    .toInt(),

  handleValidationErrors
]
