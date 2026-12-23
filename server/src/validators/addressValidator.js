
import { body, validationResult } from 'express-validator'

export const addressValidation = [
  body('recipientName')
    .trim()
    .notEmpty()
    .withMessage('Recipient name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Recipient name must be between 2 and 100 characters'),

  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^[0-9]{10,15}$/)
    .withMessage('Enter a valid phone number'),

  body('addressLine1')
    .trim()
    .notEmpty()
    .withMessage('Address line 1 is required'),

  body('addressLine2')
    .optional({ values: 'null' })
    .trim(),

  body('city')
    .trim()
    .notEmpty()
    .withMessage('City is required'),

  body('state')
    .trim()
    .notEmpty()
    .withMessage('State is required'),

  body('postalCode')
    .trim()
    .notEmpty()
    .withMessage('Postal code is required')
    .matches(/^[0-9]{5,10}$/)
    .withMessage('Enter a valid postal code'),

  body('country')
    .trim()
    .notEmpty()
    .withMessage('Country is required'),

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
