
import { useEffect, useMemo, useState } from 'react'
import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  Heart,
  ShoppingCart,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'

import styles from './CustomerProducts.module.css'
import { getProducts } from '../../services/productService'
import {
  getWishlist,
  addWishlistItem,
  removeWishlistItem,
} from '../../services/wishlistService'
import { addCartItem } from '../../services/cartService'

const categories = [
  'All Categories',
  'Electronics',
  'Fashion',
  'Home & Kitchen',
  'Books',
  'Sports',
]

const categoryIds = {
  Electronics: 1,
  Fashion: 2,
  'Home & Kitchen': 3,
  Books: 4,
  Sports: 5,
}

const categoryNames = {
  1: 'Electronics',
  2: 'Fashion',
  3: 'Home & Kitchen',
  4: 'Books',
  5: 'Sports',
}

function CustomerProducts() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const queryClient = useQueryClient()

  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All Categories')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [currentPage, setCurrentPage] = useState(1)

  const productsPerPage = 8

  useEffect(() => {
    const categoryId = Number(searchParams.get('categoryId'))

    const matchingCategory = categories.find(
      (category) => categoryIds[category] === categoryId,
    )

    setSelectedCategory(matchingCategory || 'All Categories')
    setCurrentPage(1)
  }, [searchParams])

  const filters = useMemo(
    () => ({
      page: currentPage,
      limit: productsPerPage,
      search: searchTerm.trim() || undefined,
      categoryId:
        selectedCategory !== 'All Categories'
          ? categoryIds[selectedCategory]
          : undefined,
      minPrice: minPrice !== '' ? Number(minPrice) : undefined,
      maxPrice: maxPrice !== '' ? Number(maxPrice) : undefined,
      sort:
        sortBy === 'price-low'
          ? 'price_asc'
          : sortBy === 'price-high'
            ? 'price_desc'
            : 'newest',
    }),
    [
      currentPage,
      searchTerm,
      selectedCategory,
      minPrice,
      maxPrice,
      sortBy,
    ],
  )

  const {
    data,
    isLoading,
    isError,
    error,
    isFetching,
  } = useQuery({
    queryKey: ['products', filters],
    queryFn: () => getProducts(filters),
    placeholderData: (previousData) => previousData,
  })

  const products = data?.products || []
  const pagination = data?.pagination

  const { data: wishlistData } = useQuery({
    queryKey: ['wishlist'],
    queryFn: getWishlist,
  })

  const wishlistItems = wishlistData?.wishlist?.items || []

  const wishlistMutation = useMutation({
    mutationFn: ({ productId, wishlistItemId }) => {
      if (wishlistItemId) {
        return removeWishlistItem(wishlistItemId)
      }

      return addWishlistItem(productId)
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
    mutationFn: (productId) => addCartItem(productId, 1),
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

  const toggleWishlist = (productId) => {
    const existingItem = wishlistItems.find(
      (item) => Number(item.product_id) === Number(productId),
    )

    if (existingItem) {
      wishlistMutation.mutate({
        wishlistItemId: existingItem.wishlist_item_id,
      })
    } else {
      wishlistMutation.mutate({
        productId,
      })
    }
  }

  const openProductDetails = (productId) => {
    navigate(`/customer/products/${productId}`)
  }

  const resetFilters = () => {
    setSearchTerm('')
    setSelectedCategory('All Categories')
    setMinPrice('')
    setMaxPrice('')
    setSortBy('newest')
    setCurrentPage(1)
    navigate('/customer/products', { replace: true })
  }

  const handleSearch = (value) => {
    setSearchTerm(value)
    setCurrentPage(1)
  }

  return (
    <div className={styles.productsPage}>
      <div className={styles.pageHeader}>
        <div>
          <span>SHOP SMART • LIVE BETTER</span>
          <h1>Explore Products</h1>
          <p>Discover products you'll love from our collections.</p>
        </div>
      </div>

      <div className={styles.searchBar}>
        <Search size={20} />

        <input
          type="search"
          placeholder="Search products by name..."
          value={searchTerm}
          onChange={(event) => handleSearch(event.target.value)}
        />

        {searchTerm && (
          <button
            onClick={() => handleSearch('')}
            aria-label="Clear search"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <div className={styles.productsLayout}>
        <aside className={styles.filters}>
          <div className={styles.filterHeading}>
            <h2>
              <SlidersHorizontal size={18} /> Filters
            </h2>

            <button onClick={resetFilters}>Reset</button>
          </div>

          <div className={styles.filterGroup}>
            <label htmlFor="category">Category</label>

            <select
              id="category"
              value={selectedCategory}
              onChange={(event) => {
                const value = event.target.value

                setSelectedCategory(value)
                setCurrentPage(1)

                if (value === 'All Categories') {
                  navigate('/customer/products', { replace: true })
                } else {
                  navigate(
                    `/customer/products?categoryId=${categoryIds[value]}`,
                    { replace: true },
                  )
                }
              }}
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.filterGroup}>
            <label>Price Range (₹)</label>

            <div className={styles.priceInputs}>
              <input
                type="number"
                min="0"
                placeholder="Min"
                value={minPrice}
                onChange={(event) => {
                  setMinPrice(event.target.value)
                  setCurrentPage(1)
                }}
              />

              <input
                type="number"
                min="0"
                placeholder="Max"
                value={maxPrice}
                onChange={(event) => {
                  setMaxPrice(event.target.value)
                  setCurrentPage(1)
                }}
              />
            </div>
          </div>
        </aside>

        <section className={styles.results}>
          <div className={styles.resultsHeader}>
            <p>
              Showing <strong>{products.length}</strong> of{' '}
              <strong>{pagination?.totalProducts ?? 0}</strong> products
            </p>

            <div className={styles.sortControl}>
              <label htmlFor="sort">Sort by:</label>

              <select
                id="sort"
                value={sortBy}
                onChange={(event) => {
                  setSortBy(event.target.value)
                  setCurrentPage(1)
                }}
              >
                <option value="newest">Newest</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>
          </div>

          {isLoading ? (
            <div className={styles.emptyState}>
              <p>Loading products...</p>
            </div>
          ) : isError ? (
            <div className={styles.emptyState}>
              <h3>Unable to load products</h3>
              <p>
                {error?.response?.data?.message ||
                  'Something went wrong. Please try again.'}
              </p>
            </div>
          ) : products.length > 0 ? (
            <>
              <div className={styles.productGrid}>
                {products.map((product) => {
                  const wishlistItem = wishlistItems.find(
                    (item) =>
                      Number(item.product_id) ===
                      Number(product.product_id),
                  )

                  const isWishlisted = Boolean(wishlistItem)

                  return (
                    <article
                      className={styles.productCard}
                      key={product.product_id}
                      onClick={() =>
                        openProductDetails(product.product_id)
                      }
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                          openProductDetails(product.product_id)
                        }
                      }}
                      role="link"
                      tabIndex={0}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className={styles.productImage}>
                        <button
                          className={styles.wishlistButton}
                          disabled={wishlistMutation.isPending}
                          onClick={(event) => {
                            event.stopPropagation()
                            toggleWishlist(product.product_id)
                          }}
                          aria-label={
                            isWishlisted
                              ? 'Remove from wishlist'
                              : 'Add to wishlist'
                          }
                        >
                          <Heart
                            size={19}
                            fill={isWishlisted ? '#0866e8' : 'none'}
                            color={isWishlisted ? '#0866e8' : 'currentColor'}
                          />
                        </button>

                        {product.image_url ? (
                          <img
                            src={product.image_url}
                            alt={product.product_name}
                          />
                        ) : (
                          <ShoppingCart size={42} />
                        )}
                      </div>

                      <div className={styles.productInfo}>
                        <span>
                          {categoryNames[product.category_id] || 'Other'}
                        </span>

                        <h3>{product.product_name}</h3>

                        <div className={styles.productBottom}>
                          <strong>
                            ₹
                            {Number(product.price).toLocaleString('en-IN')}
                          </strong>

                          <button
                            disabled={
                              cartMutation.isPending ||
                              Number(product.stock_quantity) <= 0
                            }
                            onClick={(event) => {
                              event.stopPropagation()
                              cartMutation.mutate(
                                Number(product.product_id),
                              )
                            }}
                          >
                            {cartMutation.isPending
                              ? 'Adding...'
                              : 'Add to Cart'}
                          </button>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>

              {pagination && pagination.totalPages > 0 && (
                <div className={styles.pagination}>
                  <button
                    disabled={currentPage === 1 || isFetching}
                    onClick={() =>
                      setCurrentPage((previous) => previous - 1)
                    }
                  >
                    Previous
                  </button>

                  <span>
                    Page {pagination.currentPage} of{' '}
                    {pagination.totalPages}
                  </span>

                  <button
                    disabled={
                      currentPage >= pagination.totalPages ||
                      isFetching
                    }
                    onClick={() =>
                      setCurrentPage((previous) => previous + 1)
                    }
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className={styles.emptyState}>
              <ShoppingCart size={40} />
              <h3>No products found</h3>
              <p>Try changing your search or filters.</p>

              <button onClick={resetFilters}>
                Clear Filters
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default CustomerProducts
