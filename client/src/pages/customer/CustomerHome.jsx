
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  ArrowRight,
  Shirt,
  Home,
  BookOpen,
  Dumbbell,
  Smartphone,
  ShoppingBag,
  Package,
  X,
} from 'lucide-react'

import { getProducts } from '../../services/productService'
import { getCategories } from '../../services/categoryService'
import {
  addWishlistItem,
  getWishlist,
  removeWishlistItem,
} from '../../services/wishlistService'
import { addCartItem } from '../../services/cartService'
import styles from './CustomerHome.module.css'

const banners = [
  {
    title: 'Discover Your Next Favourite',
    subtitle: 'Explore amazing products at great prices.',
    offer: 'SMART SHOPPING STARTS HERE',
    button: 'Explore Products',
    background: 'bannerOne',
  },
  {
    title: 'Upgrade Your Lifestyle',
    subtitle: 'Find products that make everyday better.',
    offer: 'NEW ARRIVALS',
    button: 'Shop Now',
    background: 'bannerTwo',
  },
  {
    title: 'Amazing Deals Await You',
    subtitle: 'Discover more. Shop smarter. Live better.',
    offer: 'YOUR SHOPPING DESTINATION',
    button: 'Start Shopping',
    background: 'bannerThree',
  },
]

const categoryIcons = {
  electronics: Smartphone,
  fashion: Shirt,
  'home & kitchen': Home,
  books: BookOpen,
  sports: Dumbbell,
}

const getApiErrorMessage = (error, fallback) =>
  error?.response?.data?.message ||
  error?.response?.data?.errors?.[0]?.msg ||
  error?.message ||
  fallback

function CustomerHome() {
  const [activeBanner, setActiveBanner] = useState(0)
  const [actionFeedback, setActionFeedback] = useState(null)
  const queryClient = useQueryClient()

  const currentBanner = banners[activeBanner]

  const {
    data: categoryData,
    isLoading: isLoadingCategories,
    isError: hasCategoryError,
    error: categoryError,
    refetch: refetchCategories,
  } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  })

  const {
    data: productData,
    isLoading: isLoadingProducts,
    isError: hasProductError,
    error: productError,
    refetch: refetchProducts,
  } = useQuery({
    queryKey: ['homeProducts', { page: 1, limit: 8, sort: 'newest' }],
    queryFn: () => getProducts({ page: 1, limit: 8, sort: 'newest' }),
  })

  const {
    data: wishlistData,
    isLoading: isLoadingWishlist,
    isError: hasWishlistError,
    error: wishlistError,
    refetch: refetchWishlist,
  } = useQuery({
    queryKey: ['wishlist'],
    queryFn: getWishlist,
  })

  const categories = categoryData?.categories || []
  const products = productData?.products || []
  const wishlistItems = wishlistData?.wishlist?.items || []

  const wishlistMutation = useMutation({
    mutationFn: ({ productId, wishlistItemId }) =>
      wishlistItemId
        ? removeWishlistItem(wishlistItemId)
        : addWishlistItem(productId),
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({ queryKey: ['wishlist'] })
      setActionFeedback({
        type: 'success',
        message: response?.message || 'Wishlist updated successfully.',
      })
    },
    onError: async (mutationError) => {
      await queryClient.invalidateQueries({ queryKey: ['wishlist'] })
      setActionFeedback({
        type: 'error',
        message: getApiErrorMessage(
          mutationError,
          'Unable to update wishlist. Please try again.',
        ),
      })
    },
  })

  const cartMutation = useMutation({
    mutationFn: (productId) => addCartItem(productId, 1),
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({ queryKey: ['cart'] })
      setActionFeedback({
        type: 'success',
        message: response?.message || 'Product added to cart.',
      })
    },
    onError: (mutationError) => {
      setActionFeedback({
        type: 'error',
        message: getApiErrorMessage(
          mutationError,
          'Unable to add product to cart. Please try again.',
        ),
      })
    },
  })

  const nextBanner = () => {
    setActiveBanner((previous) => (previous + 1) % banners.length)
  }

  const previousBanner = () => {
    setActiveBanner(
      (previous) => (previous - 1 + banners.length) % banners.length,
    )
  }

  const handleWishlist = (product) => {
    if (isLoadingWishlist || hasWishlistError || wishlistMutation.isPending) {
      return
    }

    const wishlistItem = wishlistItems.find(
      (item) => Number(item.product_id) === Number(product.product_id),
    )

    setActionFeedback(null)
    wishlistMutation.mutate({
      productId: Number(product.product_id),
      wishlistItemId: wishlistItem?.wishlist_item_id,
    })
  }

  const handleAddToCart = (product) => {
    if (
      Number(product.stock_quantity) <= 0 ||
      cartMutation.isPending
    ) {
      return
    }

    setActionFeedback(null)
    cartMutation.mutate(Number(product.product_id))
  }

  const renderProducts = (items) =>
    items.map((product) => {
      const wishlistItem = wishlistItems.find(
        (item) => Number(item.product_id) === Number(product.product_id),
      )
      const categoryName =
        categories.find(
          (category) =>
            Number(category.category_id) === Number(product.category_id),
        )?.category_name || 'Other'
      const isOutOfStock = Number(product.stock_quantity) <= 0

      return (
        <article className={styles.productCard} key={product.product_id}>
          <div className={styles.productImage}>
            <button
              type="button"
              className={styles.wishlistButton}
              disabled={
                isLoadingWishlist ||
                hasWishlistError ||
                wishlistMutation.isPending
              }
              onClick={() => handleWishlist(product)}
              aria-label={
                wishlistItem
                  ? `Remove ${product.product_name} from wishlist`
                  : `Add ${product.product_name} to wishlist`
              }
            >
              <Heart
                size={19}
                fill={wishlistItem ? '#0866e8' : 'none'}
                color="#0866e8"
              />
            </button>

            <Link
              to={`/customer/products/${product.product_id}`}
              className={styles.productImageLink}
              aria-label={`View ${product.product_name}`}
            >
              {product.image_url ? (
                <img src={product.image_url} alt={product.product_name} />
              ) : (
                <Package size={42} />
              )}
            </Link>
          </div>

          <div className={styles.productInfo}>
            <span className={styles.productCategory}>{categoryName}</span>
            <h3>
              <Link to={`/customer/products/${product.product_id}`}>
                {product.product_name}
              </Link>
            </h3>

            <div className={styles.productBottom}>
              <strong>
                ₹{Number(product.price).toLocaleString('en-IN')}
              </strong>
              <button
                type="button"
                className={styles.addButton}
                disabled={isOutOfStock || cartMutation.isPending}
                onClick={() => handleAddToCart(product)}
              >
                {isOutOfStock
                  ? 'Out of Stock'
                  : cartMutation.isPending
                    ? 'Adding...'
                    : 'Add'}
              </button>
            </div>
          </div>
        </article>
      )
    })

  return (
    <div className={styles.home}>
      <section className={`${styles.hero} ${styles[currentBanner.background]}`}>
        <button
          className={`${styles.sliderArrow} ${styles.previousArrow}`}
          onClick={previousBanner}
          aria-label="Previous banner"
        >
          <ChevronLeft size={24} />
        </button>

        <div className={styles.heroContent}>
          <span>{currentBanner.offer}</span>
          <h1>{currentBanner.title}</h1>
          <p>{currentBanner.subtitle}</p>
          <Link to="/customer/products" className={styles.heroButton}>
            {currentBanner.button}
            <ArrowRight size={18} />
          </Link>
        </div>

        <button
          className={`${styles.sliderArrow} ${styles.nextArrow}`}
          onClick={nextBanner}
          aria-label="Next banner"
        >
          <ChevronRight size={24} />
        </button>

        <div className={styles.sliderDots}>
          {banners.map((banner, index) => (
            <button
              key={banner.title}
              className={activeBanner === index ? styles.activeDot : ''}
              onClick={() => setActiveBanner(index)}
              aria-label={`Show banner ${index + 1}`}
            />
          ))}
        </div>
      </section>

      {hasWishlistError && (
        <div className={`${styles.feedback} ${styles.feedbackError}`} role="alert">
          <span>
            {getApiErrorMessage(
              wishlistError,
              'Unable to load your wishlist. Wishlist actions are unavailable.',
            )}
          </span>
          <button type="button" onClick={() => refetchWishlist()}>
            Try Again
          </button>
        </div>
      )}

      {actionFeedback && (
        <div
          className={`${styles.feedback} ${
            actionFeedback.type === 'error' ? styles.feedbackError : ''
          }`}
          role={actionFeedback.type === 'error' ? 'alert' : 'status'}
          aria-live="polite"
        >
          <span>{actionFeedback.message}</span>
          <button
            type="button"
            onClick={() => setActionFeedback(null)}
            aria-label="Dismiss message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.eyebrow}>EXPLORE COLLECTIONS</span>
            <h2>Shop by Categories</h2>
          </div>
          <Link to="/customer/categories">
            View All <ArrowRight size={17} />
          </Link>
        </div>

        {isLoadingCategories ? (
          <div className={styles.sectionState} aria-live="polite">
            Loading categories...
          </div>
        ) : hasCategoryError ? (
          <div className={styles.sectionState} role="alert">
            <p>
              {getApiErrorMessage(categoryError, 'Unable to load categories.')}
            </p>
            <button type="button" onClick={() => refetchCategories()}>
              Try Again
            </button>
          </div>
        ) : categories.length === 0 ? (
          <div className={styles.sectionState}>
            No categories are available right now.
          </div>
        ) : (
          <div className={styles.categoryGrid}>
            {categories.slice(0, 5).map((category) => {
              const normalizedName = category.category_name
                .trim()
                .toLowerCase()
              const Icon = categoryIcons[normalizedName] || ShoppingBag

              return (
                <Link
                  to={`/customer/products?categoryId=${category.category_id}`}
                  className={styles.categoryCard}
                  key={category.category_id}
                >
                  <div className={styles.categoryIcon}>
                    <Icon size={30} />
                  </div>
                  <h3>{category.category_name}</h3>
                  <span>
                    Explore <ArrowRight size={14} />
                  </span>
                </Link>
              )
            })}
          </div>
        )}
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.eyebrow}>HANDPICKED FOR YOU</span>
            <h2>Featured Products</h2>
          </div>
          <Link to="/customer/products">
            View All <ArrowRight size={17} />
          </Link>
        </div>

        {isLoadingProducts ? (
          <div className={styles.sectionState} aria-live="polite">
            Loading products...
          </div>
        ) : hasProductError ? (
          <div className={styles.sectionState} role="alert">
            <p>
              {getApiErrorMessage(productError, 'Unable to load products.')}
            </p>
            <button type="button" onClick={() => refetchProducts()}>
              Try Again
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className={styles.sectionState}>
            No products are available right now.
          </div>
        ) : (
          <div className={styles.productGrid}>
            {renderProducts(products.slice(0, 4))}
          </div>
        )}
      </section>

      {!isLoadingProducts && !hasProductError && products.length > 4 && (
        <section className={styles.section}>
          <div className={styles.sectionHeading}>
            <div>
              <span className={styles.eyebrow}>JUST ARRIVED</span>
              <h2>New Arrivals</h2>
            </div>
            <Link to="/customer/products">
              View All <ArrowRight size={17} />
            </Link>
          </div>

          <div className={styles.productGrid}>
            {renderProducts(products.slice(4, 8))}
          </div>
        </section>
      )}

      <section className={styles.recommendation}>
        <div>
          <span>SHOP SMARTER</span>
          <h2>Find Something You'll Love</h2>
          <p>Explore our collections and discover your next favourite.</p>
        </div>
        <Link to="/customer/products">
          Explore Products <ArrowRight size={18} />
        </Link>
      </section>
    </div>
  )
}

export default CustomerHome
