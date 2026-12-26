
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

function CustomerProductDetails() {
  const { productId } = useParams()
  const queryClient = useQueryClient()

  const [quantity, setQuantity] = useState(1)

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

export default CustomerProductDetails
