import { body, param, validationResult } from 'express-validator'

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req)

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array(),
    })
  }

  next()
}

export const productReviewIdValidation = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Product ID must be a positive integer')
    .bail()
    .custom((value) => Number.isSafeInteger(Number(value)))
    .withMessage('Product ID is too large')
    .toInt(),
  handleValidationErrors,
]

export const createProductReviewValidation = [
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be an integer from 1 to 5')
    .toInt(),
  body('comment')
    .optional({ values: 'null' })
    .isString()
    .withMessage('Review comment must be text')
    .bail()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Review comment must be 2000 characters or fewer'),
  handleValidationErrors,
]
