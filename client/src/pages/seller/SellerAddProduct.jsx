
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, PackagePlus, ImagePlus } from 'lucide-react'

import styles from './SellerAddProduct.module.css'

const initialForm = {
  productName: '',
  category: '',
  description: '',
  price: '',
  stock: '',
  imageUrl: '',
}

function SellerAddProduct() {
  const [formData, setFormData] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [successMessage, setSuccessMessage] = useState('')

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

    setSuccessMessage('')
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.productName.trim()) {
      newErrors.productName = 'Product name is required.'
    }

    if (!formData.category) {
      newErrors.category = 'Please select a category.'
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Product description is required.'
    } else if (formData.description.trim().length < 20) {
      newErrors.description = 'Description must contain at least 20 characters.'
    }

    if (!formData.price || Number(formData.price) <= 0) {
      newErrors.price = 'Enter a valid price greater than zero.'
    }

    if (
      formData.stock === '' ||
      !Number.isInteger(Number(formData.stock)) ||
      Number(formData.stock) < 0
    ) {
      newErrors.stock = 'Enter a valid stock quantity.'
    }

    if (
      formData.imageUrl &&
      !/^https?:\/\/.+/i.test(formData.imageUrl)
    ) {
      newErrors.imageUrl = 'Enter a valid image URL starting with http or https.'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!validateForm()) return

    console.log('Demo product:', formData)

    setSuccessMessage('Product added successfully! (Demo only)')

    setFormData(initialForm)
    setErrors({})
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <Link to="/seller/products" className={styles.backLink}>
            <ArrowLeft size={17} />
            Back to My Products
          </Link>

          <h1>Add New Product</h1>
          <p>Add a new product to your ShopSphere store.</p>
        </div>
      </div>

      <form className={styles.formCard} onSubmit={handleSubmit}>
        <div className={styles.sectionHeader}>
          <PackagePlus size={22} />
          <h2>Product Information</h2>
        </div>

        {successMessage && (
          <div className={styles.successMessage}>{successMessage}</div>
        )}

        <div className={styles.formGrid}>
          <div className={styles.formGroup}>
            <label htmlFor="productName">Product Name *</label>
            <input
              id="productName"
              name="productName"
              value={formData.productName}
              onChange={handleChange}
              placeholder="Enter product name"
            />
            {errors.productName && (
              <span className={styles.error}>{errors.productName}</span>
            )}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="category">Category *</label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
            >
              <option value="">Select category</option>
              <option value="Electronics">Electronics</option>
              <option value="Fashion">Fashion</option>
              <option value="Home & Kitchen">Home & Kitchen</option>
              <option value="Books">Books</option>
              <option value="Sports">Sports</option>
            </select>
            {errors.category && (
              <span className={styles.error}>{errors.category}</span>
            )}
          </div>

          <div className={`${styles.formGroup} ${styles.fullWidth}`}>
            <label htmlFor="description">Product Description *</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="5"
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
            <label htmlFor="stock">Stock Quantity *</label>
            <input
              id="stock"
              name="stock"
              type="number"
              min="0"
              step="1"
              value={formData.stock}
              onChange={handleChange}
              placeholder="Enter available quantity"
            />
            {errors.stock && (
              <span className={styles.error}>{errors.stock}</span>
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

        <div className={styles.formActions}>
          <Link to="/seller/products" className={styles.cancelButton}>
            Cancel
          </Link>

          <button type="submit" className={styles.submitButton}>
            <PackagePlus size={18} />
            Add Product
          </button>
        </div>
      </form>
    </div>
  )
}

export default SellerAddProduct
