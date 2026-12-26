import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Package,
  X,
} from 'lucide-react'

import { getCategories } from '../../services/categoryService'
import {
  deactivateSellerProduct,
  getSellerProducts,
  reactivateSellerProduct,
} from '../../services/sellerProductService'
import styles from './SellerProducts.module.css'

const getApiErrorMessage = (error, fallback) =>
  error?.response?.data?.message ||
  error?.response?.data?.errors?.[0]?.msg ||
  fallback

function SellerProducts() {
  const location = useLocation()
  const queryClient = useQueryClient()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedStatus, setSelectedStatus] = useState('All')
  const [message, setMessage] = useState(location.state?.message || '')
  const [messageError, setMessageError] = useState('')

  const {
    data: productData,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['seller-products'],
    queryFn: getSellerProducts,
  })

  const { data: categoryData } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  })

  const products = productData?.products || []
  const categories = categoryData?.categories || []

  const deactivateMutation = useMutation({
    mutationFn: deactivateSellerProduct,
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({
        queryKey: ['seller-products'],
      })
      setMessage(response.message || 'Product deactivated successfully.')
      setMessageError('')
    },
    onError: (mutationError) => {
      setMessage('')
      setMessageError(
        getApiErrorMessage(
          mutationError,
          'Unable to deactivate this product. Please try again.',
        ),
      )
    },
  })

  const reactivateMutation = useMutation({
    mutationFn: reactivateSellerProduct,
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({
        queryKey: ['seller-products'],
      })
      setMessage(response.message || 'Product reactivated successfully.')
      setMessageError('')
    },
    onError: (mutationError) => {
      setMessage('')
      setMessageError(
        getApiErrorMessage(
          mutationError,
          'Unable to reactivate this product. Please try again.',
        ),
      )
    },
  })

  const filteredProducts = products.filter((product) => {
    const matchesSearch = String(product.product_name || '')
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
    const matchesCategory =
      selectedCategory === 'All' ||
      String(product.category_id) === String(selectedCategory)
    const matchesStatus =
      selectedStatus === 'All' ||
      (selectedStatus === 'Active' && product.is_active) ||
      (selectedStatus === 'Inactive' && !product.is_active)

    return matchesSearch && matchesCategory && matchesStatus
  })

  const resetFilters = () => {
    setSearchTerm('')
    setSelectedCategory('All')
    setSelectedStatus('All')
  }

  const handleDeactivate = (product) => {
    const confirmed = window.confirm(
      `Deactivate "${product.product_name}"? It will no longer be available to customers.`,
    )

    if (confirmed) {
      deactivateMutation.mutate(product.product_id)
    }
  }

  const handleReactivate = (product) => {
    const confirmed = window.confirm(
      `Reactivate "${product.product_name}"? It will become available to customers again.`,
    )

    if (confirmed) {
      reactivateMutation.mutate(product.product_id)
    }
  }

  const activeCount = products.filter((product) => product.is_active).length
  const outOfStockCount = products.filter(
    (product) => Number(product.stock_quantity) === 0,
  ).length

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1>My Products</h1>
          <p>Manage and monitor all products in your store.</p>
        </div>

        <Link to="/seller/products/add" className={styles.addButton}>
          <Plus size={18} />
          Add Product
        </Link>
      </div>

      {message && (
        <div className={styles.successMessage} role="status" aria-live="polite">
          {message}
          <button type="button" onClick={() => setMessage('')} aria-label="Dismiss">
            <X size={16} />
          </button>
        </div>
      )}

      {messageError && (
        <div className={styles.errorMessage} role="alert">
          {messageError}
        </div>
      )}

      <div className={styles.summary}>
        <div>
          <Package size={22} />
          <span>Total Products</span>
          <strong>{products.length}</strong>
        </div>
        <div>
          <span>Active Products</span>
          <strong>{activeCount}</strong>
        </div>
        <div>
          <span>Out of Stock</span>
          <strong>{outOfStockCount}</strong>
        </div>
      </div>

      <section className={styles.productCard}>
        <div className={styles.filters}>
          <div className={styles.searchBox}>
            <Search size={18} />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(event) => setSelectedCategory(event.target.value)}
          >
            <option value="All">All Categories</option>
            {categories.map((category) => (
              <option
                key={category.category_id}
                value={category.category_id}
              >
                {category.category_name}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(event) => setSelectedStatus(event.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

          <button type="button" className={styles.resetButton} onClick={resetFilters}>
            <X size={16} />
            Reset
          </button>
        </div>

        {isLoading ? (
          <div className={styles.emptyState} aria-live="polite">
            <Package size={35} />
            <h3>Loading Products</h3>
          </div>
        ) : isError ? (
          <div className={styles.emptyState} role="alert">
            <h3>Unable to Load Products</h3>
            <p>{getApiErrorMessage(error, 'Please try again.')}</p>
            <button type="button" className={styles.retryButton} onClick={() => refetch()}>
              Try Again
            </button>
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => {
                  const categoryName =
                    categories.find(
                      (category) =>
                        String(category.category_id) ===
                        String(product.category_id),
                    )?.category_name || 'Other'
                  const stock = Number(product.stock_quantity)

                  return (
                    <tr key={product.product_id}>
                      <td>
                        <div className={styles.productName}>
                          <div className={styles.productIcon}>
                            <Package size={20} />
                          </div>
                          <strong>{product.product_name}</strong>
                        </div>
                      </td>
                      <td>{categoryName}</td>
                      <td>
                        ₹{Number(product.price).toLocaleString('en-IN')}
                      </td>
                      <td>
                        <span
                          className={
                            stock === 0
                              ? styles.outOfStock
                              : stock < 5
                                ? styles.lowStock
                                : styles.inStock
                          }
                        >
                          {stock === 0 ? 'Out of Stock' : `${stock} units`}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`${styles.statusButton} ${
                            product.is_active ? styles.active : styles.inactive
                          }`}
                        >
                          {product.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <div className={styles.actions}>
                          <Link
                            to={`/seller/products/edit/${product.product_id}`}
                            className={styles.editButton}
                            aria-label={`Edit ${product.product_name}`}
                          >
                            <Edit size={17} />
                          </Link>
                          {product.is_active && (
                            <button
                              type="button"
                              className={styles.deleteButton}
                              onClick={() => handleDeactivate(product)}
                              disabled={deactivateMutation.isPending}
                              aria-label={`Deactivate ${product.product_name}`}
                            >
                              <Trash2 size={17} />
                            </button>
                          )}
                          {!product.is_active && (
                            <button
                              type="button"
                              className={styles.reactivateButton}
                              onClick={() => handleReactivate(product)}
                              disabled={reactivateMutation.isPending}
                              aria-label={`Reactivate ${product.product_name}`}
                            >
                              Reactivate
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>

            {filteredProducts.length === 0 && (
              <div className={styles.emptyState}>
                <Package size={35} />
                <h3>No Products Found</h3>
                <p>Try changing your search or filters.</p>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  )
}

export default SellerProducts
