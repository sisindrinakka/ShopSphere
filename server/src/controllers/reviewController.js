import {
  getProductReviews as fetchProductReviews,
  createProductReview as saveProductReview,
  getSellerReviews as fetchSellerReviews,
  getSellerReviewSummary as fetchSellerReviewSummary,
} from '../models/reviewModel.js'

const parsePositiveInteger = (value, defaultValue, maxValue = Number.MAX_SAFE_INTEGER) => {
  if (value === undefined) {
    return defaultValue
  }

  if (typeof value !== 'string' || !/^\d+$/.test(value)) {
    return null
  }

  const parsed = Number(value)
  if (
    !Number.isSafeInteger(parsed) ||
    parsed < 1 ||
    parsed > maxValue
  ) {
    return null
  }

  return parsed
}

export const getCustomerProductReviews = async (req, res) => {
  const page = parsePositiveInteger(req.query.page, 1)
  const limit = parsePositiveInteger(req.query.limit, 10, 50)
  const offset = (page - 1) * limit

  if (
    page === null ||
    limit === null ||
    !Number.isSafeInteger(offset)
  ) {
    return res.status(400).json({
      success: false,
      message: 'Invalid review pagination values',
    })
  }

  try {
    const data = await fetchProductReviews(
      Number(req.params.id),
      req.user.userId,
      { page, limit, offset }
    )

    if (!data) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      })
    }

    return res.status(200).json({
      success: true,
      data,
    })
  } catch (error) {
    console.error('Customer Product Reviews Error:', error.message)
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch product reviews',
    })
  }
}

export const submitCustomerProductReview = async (req, res) => {
  try {
    const result = await saveProductReview(
      req.user.userId,
      Number(req.params.id),
      req.body.rating,
      req.body.comment || null
    )

    if (result.status === 'not_eligible') {
      return res.status(403).json({
        success: false,
        message: 'You can review this product after its order is delivered',
      })
    }

    return res.status(201).json({
      success: true,
      message: 'Your review was submitted successfully',
      data: {
        reviewId: result.reviewId,
      },
    })
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'You have already reviewed this product',
      })
    }

    console.error('Submit Customer Product Review Error:', error.message)
    return res.status(500).json({
      success: false,
      message: 'Unable to submit your review',
    })
  }
}

export const getSellerReviews = async (req, res) => {
  const page = parsePositiveInteger(req.query.page, 1)
  const limit = parsePositiveInteger(req.query.limit, 10, 50)
  const rating = req.query.rating === undefined
    ? undefined
    : parsePositiveInteger(req.query.rating, undefined, 5)
  const productId = req.query.productId === undefined
    ? undefined
    : parsePositiveInteger(req.query.productId, undefined)
  const sort = req.query.sort === undefined ? 'newest' : req.query.sort
  const offset = (page - 1) * limit

  if (
    page === null ||
    limit === null ||
    (req.query.rating !== undefined && rating === null) ||
    (req.query.productId !== undefined && productId === null) ||
    !['newest', 'oldest'].includes(sort) ||
    !Number.isSafeInteger(offset)
  ) {
    return res.status(400).json({
      success: false,
      message: 'Invalid review filters or pagination values',
    })
  }

  try {
    const data = await fetchSellerReviews(req.user.userId, {
      page,
      limit,
      offset,
      rating,
      productId,
      sort,
    })

    return res.status(200).json({
      success: true,
      data,
    })
  } catch (error) {
    console.error('Seller Reviews Error:', error.message)
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch seller reviews',
    })
  }
}

export const getSellerReviewSummary = async (req, res) => {
  try {
    const data = await fetchSellerReviewSummary(req.user.userId)
    return res.status(200).json({
      success: true,
      data,
    })
  } catch (error) {
    console.error('Seller Review Summary Error:', error.message)
    return res.status(500).json({
      success: false,
      message: 'Unable to fetch seller review summary',
    })
  }
}
