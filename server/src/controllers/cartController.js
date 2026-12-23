import { addToCart , getCartItems ,
      updateCartQuantity,
        removeCartItem
} from '../models/cartModel.js'

// Controller to add a product to the user's cart
export const addCartItem = async (req, res, next) => {
  try {
    const userId = req.user.userId
    const { productId, quantity = 1 } = req.body

    if (
      !Number.isSafeInteger(Number(productId)) ||
      Number(productId) < 1
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid product ID'
      })
    }

    if (
      !Number.isSafeInteger(Number(quantity)) ||
      Number(quantity) < 1
    ) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be a positive integer'
      })
    }

    const cartItem = await addToCart(
      userId,
      Number(productId),
      Number(quantity)
    )

    return res.status(200).json({
      success: true,
      message: 'Product added to cart successfully',
      cartItem
    })
  } catch (error) {
    next(error)
  }
}

// Controller to get the current user's cart items
export const getMyCart = async (req, res, next) => {
  try {
    const userId = req.user.userId

    const items = await getCartItems(userId)

    const totalAmount = items.reduce(
      (total, item) => total + Number(item.price) * item.quantity,
      0
    )

    return res.status(200).json({
      success: true,
      message: 'Cart retrieved successfully',
      cart: {
        items,
        totalItems: items.reduce(
          (total, item) => total + item.quantity,
          0
        ),
        totalAmount: Number(totalAmount.toFixed(2))
      }
    })
  } catch (error) {
    next(error)
  }
}

// Controller to update the quantity of a cart item
export const updateMyCartItem = async (req, res, next) => {
  try {
    const userId = req.user.userId
    const cartItemId = Number(req.params.cartItemId)
    const quantity = Number(req.body.quantity)

    if (
      !Number.isSafeInteger(cartItemId) ||
      cartItemId < 1
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid cart item ID'
      })
    }

    if (
      !Number.isSafeInteger(quantity) ||
      quantity < 1
    ) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be a positive integer'
      })
    }

    const result = await updateCartQuantity(
      userId,
      cartItemId,
      quantity
    )

    if (result.status === 'not_found') {
      return res.status(404).json({
        success: false,
        message: 'Cart item not found'
      })
    }

    if (result.status === 'inactive') {
      return res.status(400).json({
        success: false,
        message: 'This product is no longer available'
      })
    }

    if (result.status === 'insufficient_stock') {
      return res.status(400).json({
        success: false,
        message: 'Requested quantity exceeds available stock'
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Cart quantity updated successfully'
    })
  } catch (error) {
    next(error)
  }
}

// Controller to remove a cart item
export const deleteMyCartItem = async (req, res, next) => {
  try {
    const userId = req.user.userId
    const cartItemId = Number(req.params.cartItemId)

    if (
      !Number.isSafeInteger(cartItemId) ||
      cartItemId < 1
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid cart item ID'
      })
    }

    const affectedRows = await removeCartItem(
      userId,
      cartItemId
    )

    if (affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Cart item not found'
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Cart item removed successfully'
    })
  } catch (error) {
    next(error)
  }
}