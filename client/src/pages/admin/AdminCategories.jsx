import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { FolderPlus, Pencil, Search, Trash2, X } from 'lucide-react'
import {
  createAdminCategory,
  deleteAdminCategory,
  getAdminCategories,
  updateAdminCategory,
} from '../../services/adminService'
import styles from './AdminCategories.module.css'

const emptyForm = { category_name: '', description: '' }
const getApiErrorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback
const formatDate = (value) => {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
}

function AdminCategories() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [formData, setFormData] = useState(emptyForm)
  const [editingCategory, setEditingCategory] = useState(null)
  const [message, setMessage] = useState('')
  const [mutationError, setMutationError] = useState('')
  const categoriesQuery = useQuery({
    queryKey: ['admin-categories'],
    queryFn: getAdminCategories,
  })

  const refreshCategories = async (successMessage) => {
    await queryClient.invalidateQueries({ queryKey: ['admin-categories'] })
    await queryClient.invalidateQueries({ queryKey: ['admin-products'] })
    setMessage(successMessage)
    setMutationError('')
    setFormData(emptyForm)
    setEditingCategory(null)
  }

  const createMutation = useMutation({
    mutationFn: createAdminCategory,
    onSuccess: () => refreshCategories('Category created successfully.'),
    onError: (error) => {
      setMutationError(getApiErrorMessage(error, 'Unable to create category.'))
      setMessage('')
    },
  })
  const updateMutation = useMutation({
    mutationFn: ({ categoryId, category }) =>
      updateAdminCategory(categoryId, category),
    onSuccess: () => refreshCategories('Category updated successfully.'),
    onError: (error) => {
      setMutationError(getApiErrorMessage(error, 'Unable to update category.'))
      setMessage('')
    },
  })
  const deleteMutation = useMutation({
    mutationFn: deleteAdminCategory,
    onSuccess: () => refreshCategories('Category deleted successfully.'),
    onError: (error) => {
      setMutationError(getApiErrorMessage(error, 'Unable to delete category.'))
      setMessage('')
    },
  })

  const categories = categoriesQuery.data || []
  const filteredCategories = categories.filter((category) =>
    category.category_name.toLowerCase().includes(search.toLowerCase()),
  )
  const isPending =
    createMutation.isPending ||
    updateMutation.isPending ||
    deleteMutation.isPending

  const startEdit = (category) => {
    setEditingCategory(category)
    setFormData({
      category_name: category.category_name,
      description: category.description || '',
    })
    setMutationError('')
    setMessage('')
  }

  const resetForm = () => {
    setEditingCategory(null)
    setFormData(emptyForm)
    setMutationError('')
    setMessage('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const category = {
      category_name: formData.category_name.trim(),
      description: formData.description.trim(),
    }
    if (editingCategory) {
      updateMutation.mutate({
        categoryId: editingCategory.category_id,
        category,
      })
    } else {
      createMutation.mutate(category)
    }
  }

  const removeCategory = (category) => {
    if (window.confirm(`Delete category "${category.category_name}"?`)) {
      deleteMutation.mutate(category.category_id)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.heading}>
        <div>
          <h1>Category Management</h1>
          <p>Create and maintain the product categories available on ShopSphere.</p>
        </div>
      </div>

      {(message || mutationError) && (
        <div className={mutationError ? styles.errorMessage : styles.successMessage} role={mutationError ? 'alert' : 'status'}>
          {mutationError || message}
        </div>
      )}

      <div className={styles.contentGrid}>
        <section className={styles.formCard}>
          <div className={styles.sectionHeading}>
            <div className={styles.icon}><FolderPlus size={20} /></div>
            <div>
              <h2>{editingCategory ? 'Edit Category' : 'Add Category'}</h2>
              <p>{editingCategory ? 'Update category details.' : 'Add a category for product listings.'}</p>
            </div>
          </div>
          <form onSubmit={handleSubmit}>
            <label htmlFor="categoryName">Category Name</label>
            <input
              id="categoryName"
              value={formData.category_name}
              onChange={(event) => setFormData({ ...formData, category_name: event.target.value })}
              minLength="2"
              maxLength="100"
              required
            />
            <label htmlFor="categoryDescription">Description</label>
            <textarea
              id="categoryDescription"
              value={formData.description}
              onChange={(event) => setFormData({ ...formData, description: event.target.value })}
              rows="4"
            />
            <div className={styles.formActions}>
              {editingCategory && (
                <button type="button" className={styles.cancelButton} onClick={resetForm} disabled={isPending}>
                  <X size={16} /> Cancel
                </button>
              )}
              <button type="submit" className={styles.saveButton} disabled={isPending}>
                <FolderPlus size={17} />
                {isPending ? 'Saving...' : editingCategory ? 'Save Changes' : 'Add Category'}
              </button>
            </div>
          </form>
        </section>

        <section className={styles.listCard}>
          <div className={styles.listHeader}>
            <div>
              <h2>Categories</h2>
              <p>{categories.length} categories</p>
            </div>
            <div className={styles.searchBox}>
              <Search size={17} />
              <input
                type="search"
                placeholder="Search categories..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </div>

          {categoriesQuery.isLoading ? (
            <div className={styles.state} role="status">Loading categories...</div>
          ) : categoriesQuery.isError ? (
            <div className={styles.state} role="alert">
              <p>{getApiErrorMessage(categoriesQuery.error, 'Unable to load categories.')}</p>
              <button type="button" onClick={() => categoriesQuery.refetch()} disabled={categoriesQuery.isFetching}>Try again</button>
            </div>
          ) : (
            <div className={styles.tableWrapper}>
              <table>
                <thead><tr><th>Category</th><th>Description</th><th>Created</th><th>Actions</th></tr></thead>
                <tbody>
                  {filteredCategories.map((category) => (
                    <tr key={category.category_id}>
                      <td><strong>{category.category_name}</strong></td>
                      <td>{category.description || '—'}</td>
                      <td>{formatDate(category.created_at)}</td>
                      <td>
                        <div className={styles.actions}>
                          <button type="button" title="Edit category" aria-label={`Edit ${category.category_name}`} onClick={() => startEdit(category)} disabled={isPending}><Pencil size={17} /></button>
                          <button type="button" title="Delete category" aria-label={`Delete ${category.category_name}`} onClick={() => removeCategory(category)} disabled={isPending}><Trash2 size={17} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredCategories.length === 0 && (
                    <tr><td colSpan="4" className={styles.empty}>{search ? 'No categories match your search.' : 'No categories have been created yet.'}</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default AdminCategories
