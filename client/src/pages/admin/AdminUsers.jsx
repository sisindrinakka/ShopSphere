import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Search,
  Users,
  UserRound,
  Store,
  Eye,
  Ban,
  CheckCircle,
} from 'lucide-react'
import { getAdminUsers, updateAdminUserStatus } from '../../services/adminService'
import styles from './AdminUsers.module.css'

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

const titleCase = (value = '') =>
  value.charAt(0).toUpperCase() + value.slice(1)

function AdminUsers() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [selectedUser, setSelectedUser] = useState(null)
  const [mutationError, setMutationError] = useState('')
  useEffect(() => {
    const timeoutId = window.setTimeout(() => setDebouncedSearch(search), 300)
    return () => window.clearTimeout(timeoutId)
  }, [search])

  const queryParams = {
    search: debouncedSearch,
    role: roleFilter,
    status: statusFilter,
    page,
    limit: 10,
  }
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['admin-users', queryParams],
    queryFn: () => getAdminUsers(queryParams),
  })
  const users = data?.users || []

  const statusMutation = useMutation({
    mutationFn: ({ userId, isActive }) =>
      updateAdminUserStatus(userId, isActive),
    onSuccess: async () => {
      setMutationError('')
      await queryClient.invalidateQueries({ queryKey: ['admin-users'] })
    },
    onError: (requestError) => {
      setMutationError(
        getApiErrorMessage(requestError, 'Unable to update user status.'),
      )
    },
  })

  const resetPage = (setter, value) => {
    setter(value)
    setPage(1)
  }

  return (
    <div className={styles.page}>
      <div className={styles.heading}>
        <h1>Users Management</h1>
        <p>Manage customer and seller accounts on ShopSphere.</p>
      </div>

      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}>
          <Users size={24} />
          <div><p>Total Matching Users</p><h2>{data?.totalUsers ?? '—'}</h2></div>
        </div>
        <div className={styles.summaryCard}>
          <UserRound size={24} />
          <div><p>Customers on Page</p><h2>{users.filter((user) => user.role === 'customer').length}</h2></div>
        </div>
        <div className={styles.summaryCard}>
          <Store size={24} />
          <div><p>Sellers on Page</p><h2>{users.filter((user) => user.role === 'seller').length}</h2></div>
        </div>
        <div className={styles.summaryCard}>
          <CheckCircle size={24} />
          <div><p>Active on Page</p><h2>{users.filter((user) => Boolean(user.is_active)).length}</h2></div>
        </div>
      </div>

      <section className={styles.content}>
        <div className={styles.toolbar}>
          <div className={styles.searchBox}>
            <Search size={19} />
            <input
              type="search"
              placeholder="Search name or email..."
              value={search}
              onChange={(event) => resetPage(setSearch, event.target.value)}
            />
          </div>
          <select
            value={roleFilter}
            onChange={(event) => resetPage(setRoleFilter, event.target.value)}
            aria-label="Filter by role"
          >
            <option value="">All Roles</option>
            <option value="customer">Customers</option>
            <option value="seller">Sellers</option>
            <option value="admin">Administrators</option>
          </select>
          <select
            value={statusFilter}
            onChange={(event) => resetPage(setStatusFilter, event.target.value)}
            aria-label="Filter by status"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {mutationError && <p className={styles.errorMessage} role="alert">{mutationError}</p>}
        {isLoading ? (
          <div className={styles.empty} role="status">Loading users...</div>
        ) : isError ? (
          <div className={styles.errorState} role="alert">
            <p>{getApiErrorMessage(error, 'Unable to load users.')}</p>
            <button type="button" onClick={() => refetch()} disabled={isFetching}>
              {isFetching ? 'Retrying...' : 'Try again'}
            </button>
          </div>
        ) : (
          <>
            <div className={styles.tableWrapper}>
              <table>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Phone</th>
                    <th>Role</th>
                    <th>Joined Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => {
                    const isActive = Boolean(user.is_active)
                    const role = titleCase(user.role)
                    return (
                      <tr key={user.user_id}>
                        <td>
                          <div className={styles.userCell}>
                            <div className={styles.avatar}>
                              {user.full_name?.charAt(0) || '?'}
                            </div>
                            <div>
                              <strong>{user.full_name}</strong>
                              <small>{user.email}</small>
                            </div>
                          </div>
                        </td>
                        <td>{user.phone || '—'}</td>
                        <td>
                          <span className={`${styles.role} ${user.role === 'seller' ? styles.seller : styles.customer}`}>
                            {role}
                          </span>
                        </td>
                        <td>{formatDate(user.created_at)}</td>
                        <td>
                          <span className={`${styles.status} ${isActive ? styles.active : styles.inactive}`}>
                            {isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td>
                          <div className={styles.actions}>
                            <button
                              className={styles.viewButton}
                              title="View user"
                              aria-label={`View ${user.full_name}`}
                              onClick={() => setSelectedUser(user)}
                            >
                              <Eye size={17} />
                            </button>
                            {user.role !== 'admin' && (
                              <button
                                className={isActive ? styles.deactivateButton : styles.activateButton}
                                title={isActive ? 'Deactivate user' : 'Activate user'}
                                aria-label={`${isActive ? 'Deactivate' : 'Activate'} ${user.full_name}`}
                                disabled={statusMutation.isPending}
                                onClick={() => statusMutation.mutate({
                                  userId: user.user_id,
                                  isActive: isActive ? 0 : 1,
                                })}
                              >
                                {isActive ? <Ban size={17} /> : <CheckCircle size={17} />}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                  {users.length === 0 && (
                    <tr><td colSpan="6" className={styles.empty}>No users found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className={styles.pagination}>
              <p>
                Showing {users.length} of {data?.totalUsers || 0} matching users
              </p>
              <div>
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={page <= 1 || isFetching}
                >
                  Previous
                </button>
                <span>Page {data?.currentPage || page} of {Math.max(data?.totalPages || 1, 1)}</span>
                <button
                  type="button"
                  onClick={() => setPage((current) =>
                    Math.min(data?.totalPages || current, current + 1))}
                  disabled={page >= (data?.totalPages || 1) || isFetching}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {selectedUser && (
        <div className={styles.modalOverlay} onClick={() => setSelectedUser(null)}>
          <div className={styles.modal} onClick={(event) => event.stopPropagation()}>
            <button className={styles.closeButton} onClick={() => setSelectedUser(null)} aria-label="Close details">×</button>
            <h2>User Details</h2>
            <div className={styles.modalAvatar}>{selectedUser.full_name?.charAt(0) || '?'}</div>
            <h3>{selectedUser.full_name}</h3>
            <p>{selectedUser.email}</p>
            <div className={styles.details}>
              <div><span>Phone</span><strong>{selectedUser.phone || '—'}</strong></div>
              <div><span>Role</span><strong>{titleCase(selectedUser.role)}</strong></div>
              <div><span>Status</span><strong>{selectedUser.is_active ? 'Active' : 'Inactive'}</strong></div>
              <div><span>Joined</span><strong>{formatDate(selectedUser.created_at)}</strong></div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminUsers
