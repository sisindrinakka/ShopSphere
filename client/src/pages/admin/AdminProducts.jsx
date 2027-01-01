import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Search,
  Package,
  Eye,
  Ban,
  CheckCircle,
  Trash2,
  X,
  Pencil,
} from 'lucide-react'
import {
  deactivateAdminProduct,
  getAdminCategories,
  getAdminProducts,
  updateAdminProduct,
  updateAdminProductStatus,
} from '../../services/adminService'
import styles from './AdminProducts.module.css'

const getApiErrorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback

const emptyProductForm = {
  product_name: '',
  description: '',
  price: '',
  stock_quantity: '',
  category_id: '',
  image_url: '',
}

function AdminProducts() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState(emptyProductForm)
  const [mutationError, setMutationError] = useState('')
  const productsQuery = useQuery({
    queryKey: ['admin-products'],
    queryFn: getAdminProducts,
  })
  const categoriesQuery = useQuery({
    queryKey: ['admin-categories'],
    queryFn: getAdminCategories,
  })
  const products = productsQuery.data || []
  const categories = categoriesQuery.data || []

  const refreshProducts = async () => {
    setMutationError('')
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin-products'] }),
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] }),
    ])
  }

  const updateMutation = useMutation({
    mutationFn: ({ productId, product }) => updateAdminProduct(productId, product),
    onSuccess: async () => {
      setSelectedProduct(null)
      setIsEditing(false)
      await refreshProducts()
    },
    onError: (error) => setMutationError(
      getApiErrorMessage(error, 'Unable to update product.'),
    ),
  })
  const statusMutation = useMutation({
    mutationFn: ({ productId, isActive }) =>
      updateAdminProductStatus(productId, isActive),
    onSuccess: async () => {
      setSelectedProduct(null)
      await refreshProducts()
    },
    onError: (error) => setMutationError(
      getApiErrorMessage(error, 'Unable to update product status.'),
    ),
  })
  const deactivateMutation = useMutation({
    mutationFn: deactivateAdminProduct,
    onSuccess: refreshProducts,
    onError: (error) => setMutationError(
      getApiErrorMessage(error, 'Unable to deactivate product.'),
    ),
  })

  const normalizedSearch = search.toLowerCase()
  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.product_name?.toLowerCase().includes(normalizedSearch) ||
      product.seller_name?.toLowerCase().includes(normalizedSearch)
    const matchesCategory =
      categoryFilter === 'All' ||
      String(product.category_id) === categoryFilter
    const matchesStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Active' && product.is_active) ||
      (statusFilter === 'Inactive' && !product.is_active)
    return matchesSearch && matchesCategory && matchesStatus
  })
  const activeCount = products.filter((product) => product.is_active).length
  const inactiveCount = products.length - activeCount

  const openProduct = (product) => {
    setSelectedProduct(product)
    setIsEditing(false)
    setMutationError('')
  }

  const startEditing = () => {
    setFormData({
      product_name: selectedProduct.product_name || '',
      description: selectedProduct.description || '',
      price: String(selectedProduct.price ?? ''),
      stock_quantity: String(selectedProduct.stock_quantity ?? ''),
      category_id: String(selectedProduct.category_id ?? ''),
      image_url: selectedProduct.image_url || '',
    })
    setIsEditing(true)
    setMutationError('')
  }

  const saveProduct = (event) => {
    event.preventDefault()
    if (!selectedProduct) return
    updateMutation.mutate({
      productId: selectedProduct.product_id,
      product: {
        ...formData,
        price: Number(formData.price),
        stock_quantity: Number(formData.stock_quantity),
        category_id: Number(formData.category_id),
      },
    })
  }

  const toggleStatus = (product) => {
    statusMutation.mutate({
      productId: product.product_id,
      isActive: product.is_active ? 0 : 1,
    })
  }

  const deactivateProduct = (product) => {
    if (window.confirm(`Deactivate "${product.product_name}"?`)) {
      deactivateMutation.mutate(product.product_id)
      setSelectedProduct(null)
    }
  }

  const isBusy =
    updateMutation.isPending ||
    statusMutation.isPending ||
    deactivateMutation.isPending

  return (
    <div className={styles.page}>
      <div className={styles.heading}>
        <h1>Product Management</h1>
        <p>Monitor and manage all products listed on ShopSphere.</p>
      </div>

      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}><Package size={25} /><div><p>Total Products</p><h2>{products.length}</h2></div></div>
        <div className={styles.summaryCard}><CheckCircle size={25} /><div><p>Active Products</p><h2>{activeCount}</h2></div></div>
        <div className={styles.summaryCard}><Ban size={25} /><div><p>Inactive Products</p><h2>{inactiveCount}</h2></div></div>
      </div>

      <section className={styles.content}>
        <div className={styles.toolbar}>
          <div className={styles.searchBox}>
            <Search size={19} />
            <input
              type="search"
              placeholder="Search product or seller..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} aria-label="Filter by category">
            <option value="All">All Categories</option>
            {categories.map((category) => (
              <option key={category.category_id} value={String(category.category_id)}>
                {category.category_name}
              </option>
            ))}
          </select>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by status">
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        {mutationError && <p className={styles.errorMessage} role="alert">{mutationError}</p>}
        {productsQuery.isLoading ? (
          <div className={styles.empty} role="status">Loading products...</div>
        ) : productsQuery.isError ? (
          <div className={styles.errorState} role="alert">
            <p>{getApiErrorMessage(productsQuery.error, 'Unable to load product data.')}</p>
            <button type="button" onClick={() => productsQuery.refetch()} disabled={productsQuery.isFetching}>
              Try again
            </button>
          </div>
        ) : (
          <>
            {categoriesQuery.isError && (
              <div className={styles.errorMessage} role="alert">
                <span>{getApiErrorMessage(categoriesQuery.error, 'Category filters and editing are temporarily unavailable.')}</span>
                <button type="button" onClick={() => categoriesQuery.refetch()} disabled={categoriesQuery.isFetching}>
                  {categoriesQuery.isFetching ? 'Retrying...' : 'Retry categories'}
                </button>
              </div>
            )}
            <div className={styles.tableWrapper}>
              <table>
                <thead>
                  <tr><th>Product</th><th>Category</th><th>Seller</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {filteredProducts.map((product) => {
                    const isActive = Boolean(product.is_active)
                    return (
                      <tr key={product.product_id}>
                        <td><strong className={styles.productName}>{product.product_name}</strong></td>
                        <td>{product.category_name}</td>
                        <td>{product.seller_name}</td>
                        <td>₹{Number(product.price).toLocaleString('en-IN')}</td>
                        <td><span className={Number(product.stock_quantity) === 0 ? styles.outOfStock : ''}>{product.stock_quantity}</span></td>
                        <td><span className={`${styles.status} ${isActive ? styles.active : styles.inactive}`}>{isActive ? 'Active' : 'Inactive'}</span></td>
                        <td>
                          <div className={styles.actions}>
                            <button className={styles.viewButton} title="View details" aria-label={`View ${product.product_name}`} onClick={() => openProduct(product)}><Eye size={17} /></button>
                            <button
                              className={isActive ? styles.deactivateButton : styles.activateButton}
                              title={isActive ? 'Deactivate' : 'Activate'}
                              aria-label={`${isActive ? 'Deactivate' : 'Activate'} ${product.product_name}`}
                              disabled={isBusy}
                              onClick={() => toggleStatus(product)}
                            >
                              {isActive ? <Ban size={17} /> : <CheckCircle size={17} />}
                            </button>
                            {isActive && (
                              <button
                                className={styles.deleteButton}
                                title="Deactivate product"
                                aria-label={`Deactivate ${product.product_name}`}
                                disabled={isBusy}
                                onClick={() => deactivateProduct(product)}
                              >
                                <Trash2 size={17} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                  {filteredProducts.length === 0 && <tr><td colSpan="7" className={styles.empty}>No products found.</td></tr>}
                </tbody>
              </table>
            </div>
            <p className={styles.resultCount}>Showing {filteredProducts.length} of {products.length} products</p>
          </>
        )}
      </section>

      {selectedProduct && (
        <div className={styles.overlay} onClick={() => setSelectedProduct(null)}>
          <div className={styles.modal} onClick={(event) => event.stopPropagation()}>
            <button className={styles.closeButton} onClick={() => setSelectedProduct(null)} aria-label="Close product details"><X size={22} /></button>
            <div className={styles.modalIcon}><Package size={30} /></div>
            <h2>{isEditing ? 'Edit Product' : selectedProduct.product_name}</h2>
            <p className={styles.modalSubtitle}>Product Details</p>
            {isEditing ? (
              <form className={styles.editForm} onSubmit={saveProduct}>
                <label>Product Name<input required maxLength="200" value={formData.product_name} onChange={(event) => setFormData({ ...formData, product_name: event.target.value })} /></label>
                <label>Description<textarea value={formData.description} onChange={(event) => setFormData({ ...formData, description: event.target.value })} /></label>
                <div className={styles.formGrid}>
                  <label>Price<input type="number" min="0" step="0.01" required value={formData.price} onChange={(event) => setFormData({ ...formData, price: event.target.value })} /></label>
                  <label>Stock<input type="number" min="0" step="1" required value={formData.stock_quantity} onChange={(event) => setFormData({ ...formData, stock_quantity: event.target.value })} /></label>
                </div>
                <label>Category<select required value={formData.category_id} onChange={(event) => setFormData({ ...formData, category_id: event.target.value })}>
                  <option value="">Select category</option>
                  {categories.map((category) => <option key={category.category_id} value={category.category_id}>{category.category_name}</option>)}
                </select></label>
                <label>Image URL<input type="url" maxLength="500" value={formData.image_url} onChange={(event) => setFormData({ ...formData, image_url: event.target.value })} /></label>
                {mutationError && <p className={styles.errorMessage} role="alert">{mutationError}</p>}
                <div className={styles.modalActions}>
                  <button type="button" className={styles.cancelButton} onClick={() => setIsEditing(false)}>Cancel</button>
                  <button type="submit" className={styles.modalAction} disabled={updateMutation.isPending}>{updateMutation.isPending ? 'Saving...' : 'Save Changes'}</button>
                </div>
              </form>
            ) : (
              <>
                <div className={styles.details}>
                  <div><span>Category</span><strong>{selectedProduct.category_name}</strong></div>
                  <div><span>Seller</span><strong>{selectedProduct.seller_name}</strong></div>
                  <div><span>Price</span><strong>₹{Number(selectedProduct.price).toLocaleString('en-IN')}</strong></div>
                  <div><span>Stock</span><strong>{selectedProduct.stock_quantity}</strong></div>
                  <div><span>Status</span><strong>{selectedProduct.is_active ? 'Active' : 'Inactive'}</strong></div>
                </div>
                {mutationError && <p className={styles.errorMessage} role="alert">{mutationError}</p>}
                <button className={styles.modalAction} onClick={startEditing} disabled={categoriesQuery.isLoading || categoriesQuery.isError}><Pencil size={16} /> Edit Product</button>
                <button className={styles.modalAction} disabled={isBusy} onClick={() => toggleStatus(selectedProduct)}>
                  {selectedProduct.is_active ? 'Deactivate Product' : 'Activate Product'}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminProducts
