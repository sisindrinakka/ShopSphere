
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

// Validate positive numeric route IDs
const validateId = (field) => [
  param(field)
    .isInt({ min: 1 })
    .withMessage(`Invalid ${field}`)
    .toInt(),
  handleValidationErrors
]

// Seller application approval/rejection
export const sellerStatusValidation = [
  ...validateId('sellerId').slice(0, 1),
  body('status')
    .isIn(['approved', 'rejected'])
    .withMessage('Status must be approved or rejected'),
  handleValidationErrors
]

// Admin product update
export const adminProductValidation = [
  ...validateId('productId').slice(0, 1),

  body('product_name')
    .trim()
    .notEmpty()
    .withMessage('Product name is required')
    .isLength({ max: 200 })
    .withMessage('Product name cannot exceed 200 characters'),

  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be zero or greater')
    .toFloat(),

  body('stock_quantity')
    .isInt({ min: 0 })
    .withMessage('Stock quantity must be a non-negative integer')
    .toInt(),

  body('category_id')
    .isInt({ min: 1 })
    .withMessage('Invalid category ID')
    .toInt(),

  body('description')
    .optional({ values: 'null' })
    .isString()
    .withMessage('Description must be text'),

  body('image_url')
    .optional({ values: 'null' })
    .isString()
    .withMessage('Image URL must be text')
    .isLength({ max: 500 })
    .withMessage('Image URL cannot exceed 500 characters'),

  handleValidationErrors
]

// Product ID validation
export const adminProductIdValidation = validateId('productId')

export const adminProductStatusValidation = [
  ...validateId('productId').slice(0, 1),
  body('is_active')
    .custom(value =>
      [0, 1, true, false, '0', '1'].includes(value)
    )
    .withMessage('is_active must be 0 or 1')
    .customSanitizer(value =>
      value === true || value === 1 || value === '1' ? 1 : 0
    ),
  handleValidationErrors
]

// Admin order status update
export const adminOrderStatusValidation = [
  ...validateId('orderId').slice(0, 1),

  body('status')
    .isIn(['pending', 'processing', 'shipped', 'delivered', 'cancelled'])
    .withMessage('Invalid order status'),

  handleValidationErrors
]

// User account status update
export const userStatusValidation = [
  ...validateId('userId').slice(0, 1),

  body('is_active')
    .custom(value =>
      [0, 1, true, false, '0', '1'].includes(value)
    )
    .withMessage('is_active must be 0 or 1')
    .customSanitizer(value =>
      value === true || value === 1 || value === '1' ? 1 : 0
    ),

  handleValidationErrors
]

// Create category
export const categoryCreateValidation = [
  body('category_name')
    .trim()
    .notEmpty()
    .withMessage('Category name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Category name must be between 2 and 100 characters'),

  body('description')
    .optional({ values: 'null' })
    .isString()
    .withMessage('Description must be text'),

  handleValidationErrors
]

// Update category
export const categoryUpdateValidation = [
  ...validateId('categoryId').slice(0, 1),

  body('category_name')
    .trim()
    .notEmpty()
    .withMessage('Category name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Category name must be between 2 and 100 characters'),

  body('description')
    .optional({ values: 'null' })
    .isString()
    .withMessage('Description must be text'),

  handleValidationErrors
]

// Category ID validation
export const categoryIdValidation = validateId('categoryId')
