
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'
import {
  Heart,
  ShoppingCart,
  Minus,
  Plus,
  Truck,
  ShieldCheck,
  RotateCcw,
  CheckCircle,
  ChevronRight,
  Package,
  Star,
} from 'lucide-react'

import styles from './CustomerProductDetails.module.css'
import { getProductById } from '../../services/productService'
import { getCategories } from '../../services/categoryService'
import {
  getWishlist,
  addWishlistItem,
  removeWishlistItem,
} from '../../services/wishlistService'
import { addCartItem } from '../../services/cartService'
import {
  createProductReview,
  getProductReviews,
} from '../../services/reviewService'

const REVIEW_PAGE_SIZE = 10

const getApiErrorMessage = (requestError, fallback) =>
  requestError?.response?.data?.message || fallback

const formatReviewDate = (value) => {
  if (!value) return 'Date unavailable'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Date unavailable'
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function RatingStars({ rating }) {
  const roundedRating = Math.round(Number(rating) || 0)

  return (
    <span
      className={styles.reviewStars}
      aria-label={`${Number(rating).toFixed(1)} out of 5 stars`}
    >
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          size={17}
          className={
            index < roundedRating
              ? styles.filledReviewStar
              : styles.emptyReviewStar
          }
          aria-hidden="true"
        />
      ))}
    </span>
  )
}

function CustomerProductDetailsContent({ productId }) {
  const queryClient = useQueryClient()

  const [quantity, setQuantity] = useState(1)
  const [reviewPage, setReviewPage] = useState(1)
  const [reviewRating, setReviewRating] = useState(0)
  const [reviewComment, setReviewComment] = useState('')
  const [reviewSuccess, setReviewSuccess] = useState('')
  const [reviewError, setReviewError] = useState('')

  const {
    data,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['product', productId],
    queryFn: () => getProductById(productId),
    enabled: Boolean(productId),
  })

  const product = data?.product
  const reviewsQuery = useQuery({
    queryKey: ['product-reviews', productId, reviewPage],
    queryFn: () =>
      getProductReviews(productId, {
        page: reviewPage,
        limit: REVIEW_PAGE_SIZE,
      }),
    enabled: Boolean(product),
  })

  const reviewResult = reviewsQuery.data?.data
  const productReviews = reviewResult?.reviews || []
  const reviewSummary = reviewResult?.summary
  const reviewPagination = reviewResult?.pagination
  const totalReviewPages = reviewPagination?.totalPages || 0

  const reviewMutation = useMutation({
    mutationFn: (reviewData) => createProductReview(productId, reviewData),
    onSuccess: async () => {
      setReviewPage(1)
      setReviewRating(0)
      setReviewComment('')
      setReviewError('')
      setReviewSuccess('Your review was submitted successfully.')
      await queryClient.invalidateQueries({
        queryKey: ['product-reviews', productId],
      })
    },
    onError: (mutationError) => {
      setReviewSuccess('')
      setReviewError(
        getApiErrorMessage(
          mutationError,
          'Unable to submit your review. Please try again.',
        ),
      )
    },
  })

  const handleReviewSubmit = (event) => {
    event.preventDefault()
    setReviewSuccess('')
    setReviewError('')

    if (
      !Number.isInteger(reviewRating) ||
      reviewRating < 1 ||
      reviewRating > 5
    ) {
      setReviewError('Choose a rating from 1 to 5 stars.')
      return
    }

    const comment = reviewComment.trim()
    if (comment.length > 2000) {
      setReviewError('Review comment must be 2000 characters or fewer.')
      return
    }

    reviewMutation.mutate({
      rating: reviewRating,
      comment,
    })
  }

  const { data: categoryData } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
    enabled: Boolean(product),
  })
  const categories = categoryData?.categories || []

  const { data: wishlistData } = useQuery({
    queryKey: ['wishlist'],
    queryFn: getWishlist,
  })

  const wishlistItems = wishlistData?.wishlist?.items || []

  const wishlistItem = wishlistItems.find(
    (item) => Number(item.product_id) === Number(productId),
  )

  const isWishlisted = Boolean(wishlistItem)

  const wishlistMutation = useMutation({
    mutationFn: () => {
      if (wishlistItem) {
        return removeWishlistItem(wishlistItem.wishlist_item_id)
      }

      return addWishlistItem(Number(productId))
    },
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
          'Unable to update wishlist. Please try again.',
      )
    },
  })

  // Add product to cart
  const cartMutation = useMutation({
    mutationFn: () => addCartItem(Number(productId), quantity),
    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: ['cart'],
      })

      alert(response.message || 'Product added to cart successfully!')
    },
    onError: (mutationError) => {
      alert(
        mutationError?.response?.data?.message ||
          'Unable to add product to cart. Please try again.',
      )
    },
  })

  const increaseQuantity = () => {
    if (product && quantity < product.stock_quantity) {
      setQuantity((current) => current + 1)
    }
  }

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity((current) => current - 1)
    }
  }

  const handleAddToCart = () => {
    if (
      !product ||
      product.stock_quantity <= 0 ||
      cartMutation.isPending
    ) {
      return
    }

    cartMutation.mutate()
  }

  const handleWishlist = () => {
    if (!product || wishlistMutation.isPending) return
    wishlistMutation.mutate()
  }

  if (isLoading) {
    return (
      <div className={styles.detailsPage}>
        <div className={styles.emptyState}>
          Loading product details...
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className={styles.detailsPage}>
        <div className={styles.emptyState}>
          <h2>Unable to load product</h2>
          <p>
            {error?.response?.data?.message ||
              'Something went wrong. Please try again.'}
          </p>
          <Link to="/customer/products">Back to Products</Link>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className={styles.detailsPage}>
        <div className={styles.emptyState}>
          <h2>Product Not Found</h2>
          <p>This product is unavailable.</p>
          <Link to="/customer/products">Explore Products</Link>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.detailsPage}>
      <div className={styles.breadcrumb}>
        <Link to="/customer">Home</Link>
        <ChevronRight size={15} />
        <Link to="/customer/products">Products</Link>
        <ChevronRight size={15} />
        <span>{product.product_name}</span>
      </div>

      <section className={styles.productSection}>
        <div className={styles.gallery}>
          <div className={styles.mainImage}>
            {product.image_url ? (
              <img
                src={product.image_url}
                alt={product.product_name}
              />
            ) : (
              <Package size={70} />
            )}
            <span className={styles.imageLabel}>Product Image</span>
          </div>
        </div>

        <div className={styles.productInfo}>
          <span className={styles.category}>
            {categories.find(
              (category) =>
                Number(category.category_id) === Number(product.category_id),
            )?.category_name || 'Other'}
          </span>

          <h1>{product.product_name}</h1>

          <div className={styles.priceSection}>
            <span className={styles.currentPrice}>
              ₹{Number(product.price).toLocaleString('en-IN')}
            </span>
          </div>

          <p className={styles.description}>
            {product.description || 'No description available.'}
          </p>

          <div className={styles.stockStatus}>
            <CheckCircle size={17} />
            {product.stock_quantity > 0
              ? `In Stock (${product.stock_quantity} available)`
              : 'Out of Stock'}
          </div>

          <div className={styles.quantitySection}>
            <span>Quantity</span>

            <div className={styles.quantityControl}>
              <button
                type="button"
                onClick={decreaseQuantity}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
              >
                <Minus size={16} />
              </button>

              <span>{quantity}</span>

              <button
                type="button"
                onClick={increaseQuantity}
                disabled={quantity >= product.stock_quantity}
                aria-label="Increase quantity"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          <div className={styles.actionButtons}>
            <button
              type="button"
              className={styles.addToCart}
              onClick={handleAddToCart}
              disabled={
                product.stock_quantity === 0 ||
                cartMutation.isPending
              }
            >
              <ShoppingCart size={19} />
              {cartMutation.isPending ? 'Adding...' : 'Add to Cart'}
            </button>

            <button
              type="button"
              className={
                isWishlisted
                  ? styles.wishlisted
                  : styles.wishlistButton
              }
              onClick={handleWishlist}
              disabled={wishlistMutation.isPending}
              aria-label={
                isWishlisted
                  ? 'Remove from wishlist'
                  : 'Add to wishlist'
              }
            >
              <Heart
                size={20}
                fill={isWishlisted ? 'currentColor' : 'none'}
              />
            </button>
          </div>

          <div className={styles.deliveryInfo}>
            <div>
              <Truck size={21} />
              <span>Reliable Delivery</span>
            </div>

            <div>
              <ShieldCheck size={21} />
              <span>Secure Shopping</span>
            </div>

            <div>
              <RotateCcw size={21} />
              <span>Easy Returns</span>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.descriptionSection}>
        <h2>Product Description</h2>
        <p>
          {product.description || 'No description available.'}
        </p>
      </section>

      <section
        className={styles.reviewsSection}
        aria-labelledby="productReviewsTitle"
      >
        <div className={styles.reviewsHeader}>
          <div>
            <h2 id="productReviewsTitle">Customer Reviews</h2>
            <p>
              {Number(reviewSummary?.totalReviews || 0)} customer reviews
            </p>
          </div>

          <div className={styles.reviewAverage}>
            <strong>
              {reviewsQuery.isLoading
                ? '—'
                : Number(reviewSummary?.totalReviews || 0) > 0
                  ? Number(reviewSummary.averageRating).toFixed(1)
                  : '—'}
            </strong>
            {reviewSummary?.totalReviews > 0 && (
              <RatingStars rating={reviewSummary.averageRating} />
            )}
          </div>
        </div>

        {reviewsQuery.isLoading ? (
          <div className={styles.reviewState} role="status">
            Loading customer reviews...
          </div>
        ) : reviewsQuery.isError ? (
          <div className={styles.reviewState} role="alert">
            <p>
              {getApiErrorMessage(
                reviewsQuery.error,
                'Unable to load customer reviews.',
              )}
            </p>
            <button
              type="button"
              className={styles.reviewRetryButton}
              onClick={() => reviewsQuery.refetch()}
            >
              Try Again
            </button>
          </div>
        ) : productReviews.length === 0 ? (
          <div className={styles.reviewState}>
            No reviews yet. Be the first to share your experience after delivery.
          </div>
        ) : (
          <div className={styles.reviewList}>
            {productReviews.map((review) => (
              <article className={styles.reviewCard} key={review.reviewId}>
                <div className={styles.reviewCardHeader}>
                  <div>
                    <h3>{review.customerName || 'Customer'}</h3>
                    <RatingStars rating={review.rating} />
                  </div>
                  <time dateTime={review.reviewDate}>
                    {formatReviewDate(review.reviewDate)}
                  </time>
                </div>
                <p>{review.comment || 'No written comment provided.'}</p>
              </article>
            ))}
          </div>
        )}

        {reviewsQuery.isSuccess && totalReviewPages > 1 && (
          <div className={styles.reviewPagination}>
            <button
              type="button"
              onClick={() => setReviewPage((page) => page - 1)}
              disabled={reviewPage <= 1}
            >
              Previous
            </button>
            <span>
              Page {reviewPage} of {totalReviewPages}
            </span>
            <button
              type="button"
              onClick={() => setReviewPage((page) => page + 1)}
              disabled={reviewPage >= totalReviewPages}
            >
              Next
            </button>
          </div>
        )}

        {reviewSuccess && (
          <p className={styles.reviewSuccess} role="status">
            {reviewSuccess}
          </p>
        )}
        {reviewError && (
          <p className={styles.reviewError} role="alert">
            {reviewError}
          </p>
        )}

        {reviewsQuery.isSuccess && reviewResult?.hasReviewed ? (
          <div className={styles.reviewEligibility} role="status">
            You have already reviewed this product.
          </div>
        ) : reviewsQuery.isSuccess && reviewResult?.canReview ? (
          <form
            className={styles.reviewForm}
            onSubmit={handleReviewSubmit}
          >
            <h3>Write a review</h3>
            <fieldset className={styles.ratingFieldset}>
              <legend>Your rating</legend>
              <div className={styles.ratingPicker}>
                {[1, 2, 3, 4, 5].map((rating) => (
                  <button
                    key={rating}
                    type="button"
                    className={styles.ratingButton}
                    aria-label={`${rating} star${rating === 1 ? '' : 's'}`}
                    aria-pressed={reviewRating === rating}
                    disabled={reviewMutation.isPending}
                    onClick={() => {
                      setReviewRating(rating)
                      setReviewError('')
                    }}
                  >
                    <Star
                      size={24}
                      fill={
                        rating <= reviewRating ? 'currentColor' : 'none'
                      }
                    />
                  </button>
                ))}
              </div>
            </fieldset>

            <label htmlFor="productReviewComment">Comment (optional)</label>
            <textarea
              id="productReviewComment"
              value={reviewComment}
              onChange={(event) => {
                setReviewComment(event.target.value)
                setReviewError('')
              }}
              disabled={reviewMutation.isPending}
              maxLength={2000}
              rows={4}
              placeholder="Share your experience with this product"
            />
            <span className={styles.reviewCharacterCount}>
              {reviewComment.length}/2000
            </span>

            <button
              type="submit"
              className={styles.submitReviewButton}
              disabled={reviewMutation.isPending}
            >
              {reviewMutation.isPending ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        ) : reviewsQuery.isSuccess ? (
          <div className={styles.reviewEligibility}>
            You can review this product after an order containing it has been
            delivered.
          </div>
        ) : null}
      </section>

      <section className={styles.sellerSection}>
        <div className={styles.sellerIcon}>
          <Package size={25} />
        </div>

        <div>
          <span>Sold by</span>
          <h3>ShopSphere Seller #{product.seller_id}</h3>
          <p>ShopSphere seller</p>
        </div>
      </section>

      <section className={styles.relatedSection}>
        <div>
          <h2>Related Products</h2>
          <p>Discover more products you may like.</p>
        </div>

        <Link to="/customer/products">
          Explore Products
          <ChevronRight size={17} />
        </Link>
      </section>
    </div>
  )
}

function CustomerProductDetails() {
  const { productId } = useParams()

  return (
    <CustomerProductDetailsContent
      key={productId}
      productId={productId}
    />
  )
}

export default CustomerProductDetails
