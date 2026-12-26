import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Save, Package } from 'lucide-react'

import { getCategories } from '../../services/categoryService'
import {
  getSellerProducts,
  updateSellerProduct,
} from '../../services/sellerProductService'
import styles from './SellerEditProduct.module.css'

const getApiErrorMessage = (error, fallback) =>
  error?.response?.data?.message ||
  error?.response?.data?.errors?.[0]?.msg ||
  fallback

function SellerEditForm({ product, categories }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [formData, setFormData] = useState({
    productName: product.product_name || '',
    categoryId: String(product.category_id || ''),
    description: product.description || '',
    price: String(product.price ?? ''),
    stockQuantity: String(product.stock_quantity ?? ''),
    imageUrl: product.image_url || '',
  })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')

  const updateMutation = useMutation({
    mutationFn: ({ productId, productData }) =>
      updateSellerProduct(productId, productData),
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({
        queryKey: ['seller-products'],
      })
      navigate('/seller/products', {
        replace: true,
        state: {
          message: response.message || 'Product updated successfully.',
        },
      })
    },
    onError: (mutationError) => {
      setServerError(
        getApiErrorMessage(
          mutationError,
          'Unable to update product. Please try again.',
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
      newErrors.productName = 'Product name is required'
    } else if (formData.productName.trim().length > 150) {
      newErrors.productName =
        'Product name must contain at most 150 characters'
    }

    if (!formData.categoryId) {
      newErrors.categoryId = 'Please select a category'
    }

    if (formData.description.trim().length > 2000) {
      newErrors.description =
        'Description must contain at most 2000 characters'
    }

    if (!formData.price || Number(formData.price) <= 0) {
      newErrors.price = 'Enter a valid price'
    }

    if (
      formData.stockQuantity === '' ||
      !Number.isSafeInteger(Number(formData.stockQuantity)) ||
      Number(formData.stockQuantity) < 0
    ) {
      newErrors.stockQuantity = 'Enter a valid stock quantity'
    }

    if (
      formData.imageUrl &&
      !/^https?:\/\/.+/i.test(formData.imageUrl)
    ) {
      newErrors.imageUrl = 'Enter a valid image URL'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!validateForm()) return

    updateMutation.mutate({
      productId: product.product_id,
      productData: {
        categoryId: Number(formData.categoryId),
        productName: formData.productName.trim(),
        description: formData.description.trim(),
        price: Number(formData.price),
        stockQuantity: Number(formData.stockQuantity),
        imageUrl: formData.imageUrl.trim() || null,
      },
    })
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <Link to="/seller/products" className={styles.backLink}>
          <ArrowLeft size={18} />
          Back to Products
        </Link>
        <h1>Edit Product</h1>
        <p>Update your product information and inventory details.</p>
      </div>

      <form className={styles.form} onSubmit={handleSubmit}>
        {serverError && (
          <div className={styles.successMessage} role="alert">
            {serverError}
          </div>
        )}

        <div className={styles.formGrid}>
          <div className={styles.field}>
            <label htmlFor="productName">Product Name *</label>
            <input
              id="productName"
              name="productName"
              value={formData.productName}
              onChange={handleChange}
              maxLength={150}
              placeholder="Enter product name"
            />
            {errors.productName && (
              <span className={styles.error}>{errors.productName}</span>
            )}
          </div>

          <div className={styles.field}>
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

          <div className={`${styles.field} ${styles.fullWidth}`}>
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              rows="5"
              maxLength={2000}
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter description"
            />
            {errors.description && (
              <span className={styles.error}>{errors.description}</span>
            )}
          </div>

          <div className={styles.field}>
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

          <div className={styles.field}>
            <label htmlFor="stockQuantity">Stock Quantity *</label>
            <input
              id="stockQuantity"
              name="stockQuantity"
              type="number"
              min="0"
              step="1"
              value={formData.stockQuantity}
              onChange={handleChange}
              placeholder="Enter stock quantity"
            />
            {errors.stockQuantity && (
              <span className={styles.error}>{errors.stockQuantity}</span>
            )}
          </div>

          <div className={`${styles.field} ${styles.fullWidth}`}>
            <label htmlFor="imageUrl">Product Image URL</label>
            <input
              id="imageUrl"
              name="imageUrl"
              value={formData.imageUrl}
              onChange={handleChange}
              placeholder="https://example.com/product-image.jpg"
            />
            {errors.imageUrl && (
              <span className={styles.error}>{errors.imageUrl}</span>
            )}
          </div>
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.cancelButton}
            onClick={() => navigate('/seller/products')}
          >
            Cancel
          </button>
          <button
            type="submit"
            className={styles.saveButton}
            disabled={updateMutation.isPending}
          >
            <Save size={18} />
            {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  )
}

function SellerEditProduct() {
  const { id } = useParams()

  const {
    data: productData,
    isLoading: isLoadingProducts,
    isError: hasProductError,
  } = useQuery({
    queryKey: ['seller-products'],
    queryFn: getSellerProducts,
  })

  const {
    data: categoryData,
    isLoading: isLoadingCategories,
    isError: hasCategoryError,
  } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  })

  const products = productData?.products || []
  const categories = categoryData?.categories || []
  const product = products.find(
    (item) => String(item.product_id) === String(id),
  )

  if (isLoadingProducts || isLoadingCategories) {
    return (
      <div className={styles.page}>
        <div className={styles.emptyState}>
          <Package size={35} />
          <h2>Loading Product</h2>
        </div>
      </div>
    )
  }

  if (hasProductError || hasCategoryError) {
    return (
      <div className={styles.page}>
        <div className={styles.emptyState} role="alert">
          <h2>Unable to Load Product</h2>
          <Link to="/seller/products" className={styles.backLink}>
            Back to Products
          </Link>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className={styles.page}>
        <div className={styles.emptyState}>
          <Package size={35} />
          <h2>Product Not Found</h2>
          <p>This product is unavailable or does not belong to this seller.</p>
          <Link to="/seller/products" className={styles.backLink}>
            Back to Products
          </Link>
        </div>
      </div>
    )
  }

  return (
    <SellerEditForm
      key={product.product_id}
      product={product}
      categories={categories}
    />
  )
}

export default SellerEditProduct
