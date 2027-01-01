
  import express from 'express'

  import {
    getAllProducts,
    getSingleProduct
  } from '../controllers/productController.js'
  import {
    getCustomerProductReviews,
    submitCustomerProductReview,
  } from '../controllers/reviewController.js'
  import {
    protect,
    authorizeRoles,
  } from '../middleware/authMiddleware.js'
  import {
    createProductReviewValidation,
    productReviewIdValidation,
  } from '../validators/reviewValidation.js'

  const router = express.Router()

  // GET ALL PRODUCTS
  router.get('/', getAllProducts)

  // Read product reviews and submit a review as an authenticated customer
  router.get(
    '/:id/reviews',
    protect,
    authorizeRoles('customer'),
    productReviewIdValidation,
    getCustomerProductReviews
  )
  router.post(
    '/:id/reviews',
    protect,
    authorizeRoles('customer'),
    productReviewIdValidation,
    createProductReviewValidation,
    submitCustomerProductReview
  )

  // GET SINGLE PRODUCT
  router.get('/:id', getSingleProduct)

  export default router
