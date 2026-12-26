import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, PackagePlus, ImagePlus } from 'lucide-react'

import { getCategories } from '../../services/categoryService'
import { addSellerProduct } from '../../services/sellerProductService'
import styles from './SellerAddProduct.module.css'

const initialForm = {
  productName: '',
  categoryId: '',
  description: '',
  price: '',
  stockQuantity: '',
  imageUrl: '',
}

const getApiErrorMessage = (error, fallback) =>
  error?.response?.data?.message ||
  error?.response?.data?.errors?.[0]?.msg ||
  fallback

function SellerAddProduct() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [formData, setFormData] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')

  const { data: categoryData, isLoading, isError } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  })
  const categories = categoryData?.categories || []

  const createMutation = useMutation({
    mutationFn: addSellerProduct,
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({
        queryKey: ['seller-products'],
      })
      navigate('/seller/products', {
        replace: true,
        state: {
          message: response.message || 'Product added successfully.',
        },
      })
    },
    onError: (mutationError) => {
      setServerError(
        getApiErrorMessage(
          mutationError,
          'Unable to add product. Please try again.',
        ),
      )
    },
  })

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
    setErrors((previous) => ({
      ...previous,
      [name]: '',
    }))
    setServerError('')
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.productName.trim()) {
      newErrors.productName = 'Product name is required.'
    } else if (formData.productName.trim().length > 150) {
      newErrors.productName = 'Product name must contain at most 150 characters.'
    }

    if (!formData.categoryId) {
      newErrors.categoryId = 'Please select a category.'
    }

    if (formData.description.trim().length > 2000) {
      newErrors.description = 'Description must contain at most 2000 characters.'
    }

    if (!formData.price || Number(formData.price) <= 0) {
      newErrors.price = 'Enter a valid price greater than zero.'
    }

    if (
      formData.stockQuantity === '' ||
      !Number.isSafeInteger(Number(formData.stockQuantity)) ||
      Number(formData.stockQuantity) < 0
    ) {
      newErrors.stockQuantity = 'Enter a valid stock quantity.'
    }

    if (
      formData.imageUrl &&
      !/^https?:\/\/.+/i.test(formData.imageUrl)
    ) {
      newErrors.imageUrl =
        'Enter a valid image URL starting with http or https.'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!validateForm()) return

    createMutation.mutate({
      categoryId: Number(formData.categoryId),
      productName: formData.productName.trim(),
      description: formData.description.trim(),
      price: Number(formData.price),
      stockQuantity: Number(formData.stockQuantity),
      imageUrl: formData.imageUrl.trim() || null,
    })
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <Link to="/seller/products" className={styles.backLink}>
          <ArrowLeft size={17} />
          Back to My Products
        </Link>
        <h1>Add New Product</h1>
        <p>Add a new product to your ShopSphere store.</p>
      </div>

      <form className={styles.formCard} onSubmit={handleSubmit}>
        <div className={styles.sectionHeader}>
          <PackagePlus size={22} />
          <h2>Product Information</h2>
        </div>

        {serverError && (
          <div className={styles.errorMessage} role="alert">
            {serverError}
          </div>
        )}

        {isLoading ? (
          <p className={styles.loadingState}>Loading categories...</p>
        ) : isError ? (
          <p className={styles.error} role="alert">
            Unable to load categories.
          </p>
        ) : (
          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label htmlFor="productName">Product Name *</label>
              <input
                id="productName"
                name="productName"
                value={formData.productName}
                onChange={handleChange}
                placeholder="Enter product name"
                maxLength={150}
              />
              {errors.productName && (
                <span className={styles.error}>{errors.productName}</span>
              )}
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="categoryId">Category *</label>
              <select
                id="categoryId"
                name="categoryId"
                value={formData.categoryId}
                onChange={handleChange}
              >
                <option value="">Select category</option>
                {categories.map((category) => (
                  <option
                    key={category.category_id}
                    value={category.category_id}
                  >
                    {category.category_name}
                  </option>
                ))}
              </select>
              {errors.categoryId && (
                <span className={styles.error}>{errors.categoryId}</span>
              )}
            </div>

            <div className={`${styles.formGroup} ${styles.fullWidth}`}>
              <label htmlFor="description">Product Description</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="5"
                maxLength={2000}
                placeholder="Describe your product in detail..."
              />
              {errors.description && (
                <span className={styles.error}>{errors.description}</span>
              )}
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="price">Price (₹) *</label>
              <input
                id="price"
                name="price"
                type="number"
                min="0.01"
                step="0.01"
                value={formData.price}
                onChange={handleChange}
                placeholder="Enter price"
              />
              {errors.price && (
                <span className={styles.error}>{errors.price}</span>
              )}
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="stockQuantity">Stock Quantity *</label>
              <input
                id="stockQuantity"
                name="stockQuantity"
                type="number"
                min="0"
                step="1"
                value={formData.stockQuantity}
                onChange={handleChange}
                placeholder="Enter available quantity"
              />
              {errors.stockQuantity && (
                <span className={styles.error}>{errors.stockQuantity}</span>
              )}
            </div>

            <div className={`${styles.formGroup} ${styles.fullWidth}`}>
              <label htmlFor="imageUrl">Product Image URL</label>
              <div className={styles.imageInput}>
                <ImagePlus size={19} />
                <input
                  id="imageUrl"
                  name="imageUrl"
                  value={formData.imageUrl}
                  onChange={handleChange}
                  placeholder="https://example.com/product-image.jpg"
                />
              </div>
              {errors.imageUrl && (
                <span className={styles.error}>{errors.imageUrl}</span>
              )}
              <small>Optional: Add a publicly accessible image URL.</small>
            </div>
          </div>
        )}

        <div className={styles.formActions}>
          <Link to="/seller/products" className={styles.cancelButton}>
            Cancel
          </Link>
          <button
            type="submit"
            className={styles.submitButton}
            disabled={createMutation.isPending || isLoading || isError}
          >
            <PackagePlus size={18} />
            {createMutation.isPending ? 'Adding...' : 'Add Product'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default SellerAddProduct
