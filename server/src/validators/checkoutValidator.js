
import { body, validationResult } from 'express-validator'

export const checkoutValidation = [
  body('addressId')
    .notEmpty()
    .withMessage('Address ID is required')
    .isInt({ min: 1 })
    .withMessage('Address ID must be a valid positive integer')
    .toInt(),

  (req, res, next) => {
    const errors = validationResult(req)

    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      })
    }

    next()
  }
]
