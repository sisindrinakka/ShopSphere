
import { Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Heart,
  ShoppingCart,
  Trash2,
  ArrowRight,
  ShoppingBag,
  Package,
} from 'lucide-react'

import styles from './CustomerWishlist.module.css'
import {
  getWishlist,
  removeWishlistItem,
} from '../../services/wishlistService'
import { addCartItem } from '../../services/cartService'

function CustomerWishlist() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  // Fetch wishlist from backend
  const {
    data,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['wishlist'],
    queryFn: getWishlist,
  })

  const wishlist = data?.wishlist?.items || []
  const totalItems = data?.wishlist?.totalItems || 0

  const addCartItemsMutation = useMutation({
    mutationFn: async ({ products, moveFromWishlist }) =>
      Promise.all(
        products.map(async (product) => {
          try {
            await addCartItem(product.product_id, 1)
          } catch (requestError) {
            return {
              cartAdded: false,
              wishlistRemoved: false,
              errorMessage:
                requestError?.response?.data?.message ||
                'Unable to add this product to your cart.',
            }
          }

          if (!moveFromWishlist) {
            return { cartAdded: true, wishlistRemoved: false }
          }

          try {
            await removeWishlistItem(product.wishlist_item_id)
            return { cartAdded: true, wishlistRemoved: true }
          } catch (requestError) {
            return {
              cartAdded: true,
              wishlistRemoved: false,
              errorMessage:
                requestError?.response?.data?.message ||
                'The product was added to your cart but could not be removed from your wishlist.',
            }
          }
        }),
      ),
    onSuccess: (results, variables) => {
      const addedCount = results.filter((result) => result.cartAdded).length
      const removedCount = results.filter(
        (result) => result.wishlistRemoved,
      ).length

      if (addedCount === 0) {
        alert(
          results[0]?.errorMessage ||
            'Unable to add products to your cart. Please try again.',
        )
      } else if (addedCount < results.length) {
        alert(
          `${addedCount} of ${results.length} available products were added to your cart.`,
        )
      } else if (
        variables.moveFromWishlist &&
        removedCount < addedCount
      ) {
        alert(
          'Products were added to your cart, but some could not be removed from your wishlist.',
        )
      } else {
        alert(
          variables.moveFromWishlist
            ? 'Available products moved to your cart.'
            : 'Product added to your cart successfully.',
        )
      }
    },
    onSettled: async (_data, _error, variables) => {
      const invalidations = [
        queryClient.invalidateQueries({ queryKey: ['cart'] }),
      ]

      if (variables?.moveFromWishlist) {
        invalidations.push(
          queryClient.invalidateQueries({ queryKey: ['wishlist'] }),
        )
      }

      await Promise.all(invalidations)
    },
    onError: (mutationError) => {
      alert(
        mutationError?.response?.data?.message ||
          'Unable to update your cart. Please try again.',
      )
    },
  })

  // Remove wishlist item
  const removeMutation = useMutation({
    mutationFn: removeWishlistItem,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['wishlist'],
      })
    },
    onError: (mutationError) => {
      queryClient.invalidateQueries({
        queryKey: ['wishlist'],
      })
      alert(
        mutationError?.response?.data?.message ||
          'Unable to remove this product. Please try again.',
      )
    },
  })

  const handleRemove = (wishlistItemId) => {
    removeMutation.mutate(wishlistItemId)
  }

  const handleAddToCart = (product) => {
    if (addCartItemsMutation.isPending) return

    addCartItemsMutation.mutate({
      products: [product],
      moveFromWishlist: false,
    })
  }

  const handleMoveAllToCart = () => {
    const availableProducts = wishlist.filter(
      (product) => Number(product.stock_quantity) > 0,
    )

    if (availableProducts.length === 0) {
      alert('No available products to add.')
      return
    }

    if (addCartItemsMutation.isPending) return

    addCartItemsMutation.mutate({
      products: availableProducts,
      moveFromWishlist: true,
    })
  }

  if (isLoading) {
    return (
      <section className={styles.wishlistPage}>
        <div className={styles.pageHeader}>
          <div>
            <span className={styles.eyebrow}>YOUR COLLECTION</span>
            <h1>My Wishlist</h1>
            <p>Loading your saved products...</p>
          </div>
        </div>
      </section>
    )
  }

  if (isError) {
    return (
      <section className={styles.wishlistPage}>
        <div className={styles.emptyWishlist}>
          <h2>Unable to load wishlist</h2>
          <p>
            {error?.response?.data?.message ||
              'Something went wrong. Please try again.'}
          </p>
        </div>
      </section>
    )
  }

  return (
    <section className={styles.wishlistPage}>
      <div className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>YOUR COLLECTION</span>
          <h1>My Wishlist</h1>
          <p>Products you have saved for later.</p>
        </div>

        <div className={styles.wishlistCount}>
          <Heart size={19} />
          <span>{totalItems} Items</span>
        </div>
      </div>

      {wishlist.length > 0 ? (
        <>
          <div className={styles.toolbar}>
            <span>
              Showing {totalItems} saved products
            </span>

            <button
              type="button"
              onClick={handleMoveAllToCart}
              disabled={addCartItemsMutation.isPending}
            >
              <ShoppingCart size={17} />
              {addCartItemsMutation.isPending
                ? 'Updating Cart...'
                : 'Move Available Items to Cart'}
            </button>
          </div>

          <div className={styles.wishlistGrid}>
            {wishlist.map((product) => {
              const isInStock = Number(product.stock_quantity) > 0

              return (
                <article
                  className={styles.productCard}
                  key={product.wishlist_item_id}
                >
                  <div className={styles.productImage}>
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.product_name}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'contain',
                        }}
                      />
                    ) : (
                      <Package size={65} />
                    )}

                    <button
                      type="button"
                      className={styles.removeButton}
                      onClick={() =>
                        handleRemove(product.wishlist_item_id)
                      }
                      disabled={
                        removeMutation.isPending ||
                        addCartItemsMutation.isPending
                      }
                      aria-label={`Remove ${product.product_name} from wishlist`}
                    >
                      <Trash2 size={17} />
                    </button>

                    {!isInStock && (
                      <span className={styles.outOfStock}>
                        Out of Stock
                      </span>
                    )}
                  </div>

                  <div className={styles.productInfo}>
                    <span className={styles.category}>
                      ShopSphere Product
                    </span>

                    <h2>{product.product_name}</h2>

                    <div className={styles.price}>
                      ₹
                      {Number(product.price).toLocaleString('en-IN')}
                    </div>

                    <div className={styles.actions}>
                      <button
                        type="button"
                        className={styles.addToCart}
                        disabled={
                          !isInStock || addCartItemsMutation.isPending
                        }
                        onClick={() => handleAddToCart(product)}
                      >
                        <ShoppingCart size={16} />
                        Add to Cart
                      </button>

                      <button
                        type="button"
                        className={styles.viewButton}
                        onClick={() =>
                          navigate(
                            `/customer/products/${product.product_id}`,
                          )
                        }
                      >
                        View
                      </button>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>

          <div className={styles.continueShopping}>
            <Link to="/customer/products">
              Continue Shopping
              <ArrowRight size={17} />
            </Link>
          </div>
        </>
      ) : (
        <div className={styles.emptyWishlist}>
          <div className={styles.emptyIcon}>
            <ShoppingBag size={42} />
          </div>

          <h2>Your Wishlist is Empty</h2>

          <p>
            You haven't saved any products yet. Explore our
            products and add your favourites here.
          </p>

          <Link to="/customer/products">
            Explore Products
            <ArrowRight size={17} />
          </Link>
        </div>
      )}
    </section>
  )
}

export default CustomerWishlist
