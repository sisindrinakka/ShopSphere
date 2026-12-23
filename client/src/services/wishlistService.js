
import api from './api'

// Get customer's wishlist
export const getWishlist = async () => {
  const response = await api.get('/wishlist')
  return response.data
}

// Add product to wishlist
export const addWishlistItem = async (productId) => {
  const response = await api.post('/wishlist/add', {
    productId,
  })

  return response.data
}

// Remove product from wishlist
export const removeWishlistItem = async (wishlistItemId) => {
  const response = await api.delete(`/wishlist/${wishlistItemId}`)
  return response.data
}
