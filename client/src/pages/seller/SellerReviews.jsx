import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  MessageSquare,
  Package,
  RefreshCw,
  Star,
} from 'lucide-react'

import {
  getSellerReviews,
  getSellerReviewSummary,
} from '../../services/sellerReviewService'
import styles from './SellerReviews.module.css'

const PAGE_SIZE = 10

const getApiErrorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback

const formatDate = (value) => {
  if (!value) return 'Date unavailable'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Date unavailable'
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function RatingStars({ rating, size = 17 }) {
  const roundedRating = Math.round(Number(rating) || 0)

  return (
    <span
      className={styles.stars}
      aria-label={`${Number(rating).toFixed(1)} out of 5 stars`}
    >
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          size={size}
          className={index < roundedRating ? styles.filledStar : styles.emptyStar}
          aria-hidden="true"
        />
      ))}
    </span>
  )
}

function SellerReviews() {
  const [rating, setRating] = useState('')
  const [productId, setProductId] = useState('')
  const [sort, setSort] = useState('newest')
  const [page, setPage] = useState(1)

  const filters = {
    page,
    limit: PAGE_SIZE,
    sort,
    ...(rating ? { rating } : {}),
    ...(productId ? { productId } : {}),
  }

  const summaryQuery = useQuery({
    queryKey: ['seller-review-summary'],
    queryFn: getSellerReviewSummary,
  })
  const reviewsQuery = useQuery({
    queryKey: ['seller-reviews', filters],
    queryFn: () => getSellerReviews(filters),
  })

  const summary = summaryQuery.data?.data
  const result = reviewsQuery.data?.data
  const reviews = result?.reviews || []
  const pagination = result?.pagination
  const products = summary?.products || []
  const isLoading = summaryQuery.isLoading || reviewsQuery.isLoading
  const hasError = summaryQuery.isError || reviewsQuery.isError
  const totalPages = pagination?.totalPages || 0

  const retry = () => {
    summaryQuery.refetch()
    reviewsQuery.refetch()
  }

  const changeRating = (event) => {
    setPage(1)
    setRating(event.target.value)
  }

  const changeProduct = (event) => {
    setPage(1)
    setProductId(event.target.value)
  }

  const changeSort = (event) => {
    setPage(1)
    setSort(event.target.value)
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1>Reviews &amp; Ratings</h1>
          <p>See what customers think about your products.</p>
        </div>
        <div className={styles.readOnlyBadge}>
          <MessageSquare size={16} />
          Read only
        </div>
      </header>

      {isLoading ? (
        <div className={styles.state} aria-live="polite">
          Loading reviews...
        </div>
      ) : hasError ? (
        <div className={styles.state} role="alert">
          <p>
            {getApiErrorMessage(
              summaryQuery.error || reviewsQuery.error,
              'Unable to load seller reviews.',
            )}
          </p>
          <button type="button" onClick={retry}>
            <RefreshCw size={16} />
            Try again
          </button>
        </div>
      ) : (
        <>
          <section className={styles.summaryGrid} aria-label="Review summary">
            <article className={styles.summaryCard}>
              <div className={styles.summaryIcon}>
                <Star size={21} />
              </div>
              <div>
                <p>Average rating</p>
                <div className={styles.averageRow}>
                  <strong>{Number(summary?.averageRating || 0).toFixed(1)}</strong>
                  <RatingStars rating={summary?.averageRating || 0} />
                </div>
              </div>
            </article>

            <article className={styles.summaryCard}>
              <div className={`${styles.summaryIcon} ${styles.reviewIcon}`}>
                <MessageSquare size={21} />
              </div>
              <div>
                <p>Total reviews</p>
                <strong>{summary?.totalReviews || 0}</strong>
              </div>
            </article>

            <article className={`${styles.summaryCard} ${styles.distributionCard}`}>
              <div className={styles.distributionHeader}>
                <div className={`${styles.summaryIcon} ${styles.productIcon}`}>
                  <Package size={21} />
                </div>
                <div>
                  <p>Rating distribution</p>
                  <span>Reviews by star rating</span>
                </div>
              </div>
              <div className={styles.distributionList}>
                {[...(summary?.ratingDistribution || [])]
                  .sort((left, right) => right.rating - left.rating)
                  .map(({ rating: starRating, count }) => {
                    const total = summary?.totalReviews || 0
                    const percentage = total
                      ? (count / total) * 100
                      : 0

                    return (
                      <div className={styles.distributionRow} key={starRating}>
                        <span>{starRating} <Star size={13} /></span>
                        <div
                          className={styles.barTrack}
                          role="img"
                          aria-label={`${count} ${starRating}-star reviews`}
                        >
                          <span style={{ width: `${percentage}%` }} />
                        </div>
                        <span className={styles.distributionCount}>{count}</span>
                      </div>
                    )
                  })}
              </div>
            </article>
          </section>

          <section className={styles.reviewsSection}>
            <div className={styles.sectionHeader}>
              <div>
                <h2>Customer reviews</h2>
                <p>{pagination?.totalReviews || 0} reviews match these filters</p>
              </div>
              <div className={styles.filters}>
                <label>
                  <span>Rating</span>
                  <select value={rating} onChange={changeRating}>
                    <option value="">All ratings</option>
                    {[5, 4, 3, 2, 1].map((value) => (
                      <option key={value} value={value}>
                        {value} stars
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>Product</span>
                  <select value={productId} onChange={changeProduct}>
                    <option value="">All products</option>
                    {products.map((product) => (
                      <option key={product.productId} value={product.productId}>
                        {product.productName}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>Sort by</span>
                  <select value={sort} onChange={changeSort}>
                    <option value="newest">Newest first</option>
                    <option value="oldest">Oldest first</option>
                  </select>
                </label>
              </div>
            </div>

            {reviews.length === 0 ? (
              <div className={styles.emptyState}>
                <MessageSquare size={35} />
                <h3>
                  {summary?.totalReviews
                    ? 'No reviews match these filters'
                    : 'No reviews yet'}
                </h3>
                <p>
                  {summary?.totalReviews
                    ? 'Try changing the rating or product filters.'
                    : 'Customer reviews for your products will appear here.'}
                </p>
              </div>
            ) : (
              <div className={styles.reviewList}>
                {reviews.map((review) => (
                  <article className={styles.reviewCard} key={review.reviewId}>
                    <div className={styles.reviewTop}>
                      <div>
                        <h3>{review.customerName || 'Customer'}</h3>
                        <p className={styles.productName}>
                          {review.productName}
                        </p>
                      </div>
                      <time dateTime={review.reviewDate}>
                        {formatDate(review.reviewDate)}
                      </time>
                    </div>
                    <div className={styles.reviewRating}>
                      <RatingStars rating={review.rating} />
                      <span>{review.rating} / 5</span>
                    </div>
                    <p className={styles.reviewText}>
                      {review.reviewText?.trim() || 'No written comment provided.'}
                    </p>
                  </article>
                ))}
              </div>
            )}

            {totalPages > 1 && (
              <div className={styles.pagination}>
                <button
                  type="button"
                  onClick={() => setPage((current) => current - 1)}
                  disabled={page <= 1}
                >
                  Previous
                </button>
                <span>Page {page} of {totalPages}</span>
                <button
                  type="button"
                  onClick={() => setPage((current) => current + 1)}
                  disabled={page >= totalPages}
                >
                  Next
                </button>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}

export default SellerReviews
