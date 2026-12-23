import {
  addToWishlist,
  getWishlist,
  removeFromWishlist
} from '../models/wishlistModel.js'

// Add product to wishlist
export const addWishlistItem = async (req, res, next) => {
  try {
    const userId = req.user.userId
    const productId = Number(req.body.productId)

    if (
      !Number.isSafeInteger(productId) ||
      productId < 1
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID'
      })
    }

    const item = await addToWishlist(userId, productId)

    return res.status(201).json({
      success: true,
      message: 'Product added to wishlist successfully',
      item
    })
  } catch (error) {
    next(error)
  }
}

// Get customer's wishlist
export const getMyWishlist = async (req, res, next) => {
  try {
    const userId = req.user.userId

    const items = await getWishlist(userId)

    return res.status(200).json({
      success: true,
      message: 'Wishlist retrieved successfully',
      wishlist: {
        items,
        totalItems: items.length
      }
    })
  } catch (error) {
    next(error)
  }
}

// Remove product from wishlist
export const deleteWishlistItem = async (req, res, next) => {
  try {
    const userId = req.user.userId
    const wishlistItemId = Number(req.params.wishlistItemId)

    if (
      !Number.isSafeInteger(wishlistItemId) ||
      wishlistItemId < 1
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid wishlist item ID'
      })
    }

    const affectedRows = await removeFromWishlist(
      userId,
      wishlistItemId
    )

    if (affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Wishlist item not found'
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Product removed from wishlist successfully'
    })
  } catch (error) {
    next(error)
  }
}