
import { useState } from 'react'
import {
  Search,
  Package,
  Eye,
  Ban,
  CheckCircle,
  Trash2,
  X,
} from 'lucide-react'
import styles from './AdminProducts.module.css'

const initialProducts = [
  { id: 1, name: 'Samsung Galaxy S25', category: 'Electronics', seller: 'Tech World', price: 79999, stock: 15, status: 'Active' },
  { id: 2, name: 'Apple AirPods Pro', category: 'Electronics', seller: 'Tech World', price: 24999, stock: 25, status: 'Active' },
  { id: 3, name: 'Men Casual Shirt', category: 'Fashion', seller: 'Fashion Hub', price: 1299, stock: 40, status: 'Active' },
  { id: 4, name: 'Kitchen Mixer', category: 'Home & Kitchen', seller: 'Home Essentials', price: 3499, stock: 0, status: 'Inactive' },
  { id: 5, name: 'Running Shoes', category: 'Sports', seller: 'Sports Corner', price: 2999, stock: 18, status: 'Active' },
  { id: 6, name: 'Programming Book', category: 'Books', seller: 'Book Store', price: 599, stock: 30, status: 'Active' },
]

function AdminProducts() {
  const [products, setProducts] = useState(initialProducts)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedProduct, setSelectedProduct] = useState(null)

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.seller.toLowerCase().includes(search.toLowerCase())

    const matchesCategory =
      categoryFilter === 'All' || product.category === categoryFilter

    const matchesStatus =
      statusFilter === 'All' || product.status === statusFilter

    return matchesSearch && matchesCategory && matchesStatus
  })

  const toggleStatus = (id) => {
    setProducts((previous) =>
      previous.map((product) =>
        product.id === id
          ? { ...product, status: product.status === 'Active' ? 'Inactive' : 'Active' }
          : product,
      ),
    )
    setSelectedProduct(null)
  }

  const deleteProduct = (id) => {
    const confirmed = window.confirm('Are you sure you want to delete this product?')

    if (confirmed) {
      setProducts((previous) => previous.filter((product) => product.id !== id))
      setSelectedProduct(null)
    }
  }

  const activeCount = products.filter((product) => product.status === 'Active').length
  const inactiveCount = products.filter((product) => product.status === 'Inactive').length

  return (
    <div className={styles.page}>
      <div className={styles.heading}>
        <div>
          <h1>Product Management</h1>
          <p>Monitor and manage all products listed on ShopSphere.</p>
        </div>
      </div>

      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}>
          <Package size={25} />
          <div><p>Total Products</p><h2>{products.length}</h2></div>
        </div>
        <div className={styles.summaryCard}>
          <CheckCircle size={25} />
          <div><p>Active Products</p><h2>{activeCount}</h2></div>
        </div>
        <div className={styles.summaryCard}>
          <Ban size={25} />
          <div><p>Inactive Products</p><h2>{inactiveCount}</h2></div>
        </div>
      </div>

      <section className={styles.content}>
        <div className={styles.toolbar}>
          <div className={styles.searchBox}>
            <Search size={19} />
            <input
              type="text"
              placeholder="Search product or seller..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
            <option value="All">All Categories</option>
            <option value="Electronics">Electronics</option>
            <option value="Fashion">Fashion</option>
            <option value="Home & Kitchen">Home & Kitchen</option>
            <option value="Books">Books</option>
            <option value="Sports">Sports</option>
          </select>

          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        <div className={styles.tableWrapper}>
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Seller</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id}>
                  <td><strong className={styles.productName}>{product.name}</strong></td>
                  <td>{product.category}</td>
                  <td>{product.seller}</td>
                  <td>₹{product.price.toLocaleString('en-IN')}</td>
                  <td>
                    <span className={product.stock === 0 ? styles.outOfStock : ''}>
                      {product.stock}
                    </span>
                  </td>
                  <td>
                    <span className={`${styles.status} ${product.status === 'Active' ? styles.active : styles.inactive}`}>
                      {product.status}
                    </span>
                  </td>
                  <td>
                    <div className={styles.actions}>
                      <button className={styles.viewButton} title="View details" onClick={() => setSelectedProduct(product)}>
                        <Eye size={17} />
                      </button>
                      <button
                        className={product.status === 'Active' ? styles.deactivateButton : styles.activateButton}
                        title={product.status === 'Active' ? 'Deactivate' : 'Activate'}
                        onClick={() => toggleStatus(product.id)}
                      >
                        {product.status === 'Active' ? <Ban size={17} /> : <CheckCircle size={17} />}
                      </button>
                      <button className={styles.deleteButton} title="Delete product" onClick={() => deleteProduct(product.id)}>
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredProducts.length === 0 && (
                <tr><td colSpan="7" className={styles.empty}>No products found.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <p className={styles.resultCount}>
          Showing {filteredProducts.length} of {products.length} products
        </p>
      </section>

      {selectedProduct && (
        <div className={styles.overlay} onClick={() => setSelectedProduct(null)}>
          <div className={styles.modal} onClick={(event) => event.stopPropagation()}>
            <button className={styles.closeButton} onClick={() => setSelectedProduct(null)}>
              <X size={22} />
            </button>
            <div className={styles.modalIcon}><Package size={30} /></div>
            <h2>{selectedProduct.name}</h2>
            <p className={styles.modalSubtitle}>Product Details</p>

            <div className={styles.details}>
              <div><span>Category</span><strong>{selectedProduct.category}</strong></div>
              <div><span>Seller</span><strong>{selectedProduct.seller}</strong></div>
              <div><span>Price</span><strong>₹{selectedProduct.price.toLocaleString('en-IN')}</strong></div>
              <div><span>Stock</span><strong>{selectedProduct.stock}</strong></div>
              <div><span>Status</span><strong>{selectedProduct.status}</strong></div>
            </div>

            <button className={styles.modalAction} onClick={() => toggleStatus(selectedProduct.id)}>
              {selectedProduct.status === 'Active' ? 'Deactivate Product' : 'Activate Product'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminProducts
