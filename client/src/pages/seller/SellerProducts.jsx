
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Package,
  X,
} from 'lucide-react'

import styles from './SellerProducts.module.css'

const initialProducts = [
  {
    id: 1,
    name: 'Samsung Galaxy S25',
    category: 'Electronics',
    price: 74999,
    stock: 15,
    status: 'Active',
  },
  {
    id: 2,
    name: 'Wireless Headphones',
    category: 'Electronics',
    price: 2499,
    stock: 0,
    status: 'Active',
  },
  {
    id: 3,
    name: 'Running Shoes',
    category: 'Fashion',
    price: 3499,
    stock: 32,
    status: 'Active',
  },
  {
    id: 4,
    name: 'Smart Speaker',
    category: 'Electronics',
    price: 4999,
    stock: 8,
    status: 'Inactive',
  },
  {
    id: 5,
    name: 'Table Lamp',
    category: 'Home & Kitchen',
    price: 1599,
    stock: 20,
    status: 'Active',
  },
  {
    id: 6,
    name: 'Java Programming Book',
    category: 'Books',
    price: 699,
    stock: 4,
    status: 'Active',
  },
]

function SellerProducts() {
  const [products, setProducts] = useState(initialProducts)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [selectedStatus, setSelectedStatus] = useState('All')

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase())

    const matchesCategory =
      selectedCategory === 'All' ||
      product.category === selectedCategory

    const matchesStatus =
      selectedStatus === 'All' ||
      product.status === selectedStatus

    return matchesSearch && matchesCategory && matchesStatus
  })

  const handleDelete = (productId) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this product?',
    )

    if (confirmed) {
      setProducts((previous) =>
        previous.filter((product) => product.id !== productId),
      )
    }
  }

  const handleToggleStatus = (productId) => {
    setProducts((previous) =>
      previous.map((product) =>
        product.id === productId
          ? {
              ...product,
              status: product.status === 'Active' ? 'Inactive' : 'Active',
            }
          : product,
      ),
    )
  }

  const resetFilters = () => {
    setSearchTerm('')
    setSelectedCategory('All')
    setSelectedStatus('All')
  }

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

      <div className={styles.summary}>
        <div>
          <Package size={22} />
          <span>Total Products</span>
          <strong>{products.length}</strong>
        </div>

        <div>
          <span>Active Products</span>
          <strong>
            {products.filter((product) => product.status === 'Active').length}
          </strong>
        </div>

        <div>
          <span>Out of Stock</span>
          <strong>
            {products.filter((product) => product.stock === 0).length}
          </strong>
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
            <option value="Electronics">Electronics</option>
            <option value="Fashion">Fashion</option>
            <option value="Home & Kitchen">Home & Kitchen</option>
            <option value="Books">Books</option>
            <option value="Sports">Sports</option>
          </select>

          <select
            value={selectedStatus}
            onChange={(event) => setSelectedStatus(event.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

          <button
            type="button"
            className={styles.resetButton}
            onClick={resetFilters}
          >
            <X size={16} />
            Reset
          </button>
        </div>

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
              {filteredProducts.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div className={styles.productName}>
                      <div className={styles.productIcon}>
                        <Package size={20} />
                      </div>
                      <strong>{product.name}</strong>
                    </div>
                  </td>

                  <td>{product.category}</td>

                  <td>₹{product.price.toLocaleString('en-IN')}</td>

                  <td>
                    <span
                      className={
                        product.stock === 0
                          ? styles.outOfStock
                          : product.stock < 5
                            ? styles.lowStock
                            : styles.inStock
                      }
                    >
                      {product.stock === 0
                        ? 'Out of Stock'
                        : `${product.stock} units`}
                    </span>
                  </td>

                  <td>
                    <button
                      type="button"
                      className={`${styles.statusButton} ${
                        product.status === 'Active'
                          ? styles.active
                          : styles.inactive
                      }`}
                      onClick={() => handleToggleStatus(product.id)}
                    >
                      {product.status}
                    </button>
                  </td>

                  <td>
                    <div className={styles.actions}>
                      <Link
                        to={`/seller/products/edit/${product.id}`}
                        className={styles.editButton}
                        aria-label={`Edit ${product.name}`}
                      >
                        <Edit size={17} />
                      </Link>

                      <button
                        type="button"
                        className={styles.deleteButton}
                        onClick={() => handleDelete(product.id)}
                        aria-label={`Delete ${product.name}`}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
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
      </section>
    </div>
  )
}

export default SellerProducts
