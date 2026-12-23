
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Save } from 'lucide-react'
import styles from './SellerEditProduct.module.css'

const sampleProducts = {
  1: {
    productName: 'Samsung Galaxy S25',
    category: 'Electronics',
    description: 'Latest Samsung smartphone with advanced camera and powerful performance.',
    price: '79999',
    stock: '15',
    imageUrl: '',
  },
  2: {
    productName: 'Nike Air Max Shoes',
    category: 'Fashion',
    description: 'Comfortable and stylish shoes suitable for everyday use.',
    price: '5999',
    stock: '25',
    imageUrl: '',
  },
}

function SellerEditProduct() {
  const { id } = useParams()
  const navigate = useNavigate()

  const product = sampleProducts[id] || sampleProducts[1]

  const [formData, setFormData] = useState(product)
  const [errors, setErrors] = useState({})
  const [successMessage, setSuccessMessage] = useState('')

  const handleChange = event => {
    const { name, value } = event.target

    setFormData(prev => ({
      ...prev,
      [name]: value,
    }))

    setErrors(prev => ({
      ...prev,
      [name]: '',
    }))

    setSuccessMessage('')
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.productName.trim()) {
      newErrors.productName = 'Product name is required'
    }

    if (!formData.category) {
      newErrors.category = 'Please select a category'
    }

    if (formData.description.trim().length < 20) {
      newErrors.description = 'Description must contain at least 20 characters'
    }

    if (!formData.price || Number(formData.price) <= 0) {
      newErrors.price = 'Enter a valid price'
    }

    if (
      formData.stock === '' ||
      !Number.isInteger(Number(formData.stock)) ||
      Number(formData.stock) < 0
    ) {
      newErrors.stock = 'Enter a valid stock quantity'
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

  const handleSubmit = event => {
    event.preventDefault()

    if (!validateForm()) return

    console.log('Updated product:', {
      id,
      ...formData,
    })

    setSuccessMessage('Product details updated successfully!')
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <Link to="/seller/products" className={styles.backLink}>
            <ArrowLeft size={18} />
            Back to Products
          </Link>

          <h1>Edit Product</h1>
          <p>Update your product information and inventory details.</p>
        </div>
      </div>

      <form className={styles.form} onSubmit={handleSubmit}>
        {successMessage && (
          <div className={styles.successMessage}>
            {successMessage}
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
              placeholder="Enter product name"
            />
            {errors.productName && (
              <span className={styles.error}>{errors.productName}</span>
            )}
          </div>

          <div className={styles.field}>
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

          <div className={`${styles.field} ${styles.fullWidth}`}>
            <label htmlFor="description">Description *</label>
            <textarea
              id="description"
              name="description"
              rows="5"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter product description"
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
              min="0"
              value={formData.price}
              onChange={handleChange}
              placeholder="Enter price"
            />
            {errors.price && (
              <span className={styles.error}>{errors.price}</span>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="stock">Stock Quantity *</label>
            <input
              id="stock"
              name="stock"
              type="number"
              min="0"
              value={formData.stock}
              onChange={handleChange}
              placeholder="Enter stock quantity"
            />
            {errors.stock && (
              <span className={styles.error}>{errors.stock}</span>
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

          <button type="submit" className={styles.saveButton}>
            <Save size={18} />
            Save Changes
          </button>
        </div>
      </form>
    </div>
  )
}

export default SellerEditProduct
