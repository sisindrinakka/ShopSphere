import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  Search,
  Store,
  Clock,
  CheckCircle,
  XCircle,
  Eye,
  Check,
  X,
} from 'lucide-react'
import { getAdminSellers, updateAdminSellerStatus } from '../../services/adminService'
import styles from './AdminSellers.module.css'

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

const sellerStatusLabel = (status) =>
  status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Unknown'

function AdminSellers() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedSeller, setSelectedSeller] = useState(null)
  const [mutationError, setMutationError] = useState('')
  const { data: sellers = [], isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['admin-sellers'],
    queryFn: () => getAdminSellers(),
  })

  const statusMutation = useMutation({
    mutationFn: ({ sellerId, status }) =>
      updateAdminSellerStatus(sellerId, status),
    onSuccess: async () => {
      setSelectedSeller(null)
      setMutationError('')
      await queryClient.invalidateQueries({ queryKey: ['admin-sellers'] })
      await queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] })
    },
    onError: (requestError) => {
      setMutationError(
        getApiErrorMessage(requestError, 'Unable to update seller application.'),
      )
    },
  })

  const normalizedSearch = search.toLowerCase()
  const filteredSellers = sellers.filter((seller) => {
    const matchesSearch =
      seller.full_name?.toLowerCase().includes(normalizedSearch) ||
      seller.email?.toLowerCase().includes(normalizedSearch)
    const matchesStatus =
      statusFilter === 'All' || seller.seller_status === statusFilter
    return matchesSearch && matchesStatus
  })

  const pendingCount = sellers.filter((seller) => seller.seller_status === 'pending').length
  const approvedCount = sellers.filter((seller) => seller.seller_status === 'approved').length
  const rejectedCount = sellers.filter((seller) => seller.seller_status === 'rejected').length

  const reviewSeller = (seller, status) => {
    statusMutation.mutate({ sellerId: seller.user_id, status })
  }

  return (
    <div className={styles.page}>
      <div className={styles.heading}>
        <h1>Seller Management</h1>
        <p>Review seller applications and manage seller approvals.</p>
      </div>

      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}><Store size={24} /><div><p>Total Sellers</p><h2>{sellers.length}</h2></div></div>
        <div className={styles.summaryCard}><Clock size={24} /><div><p>Pending</p><h2>{pendingCount}</h2></div></div>
        <div className={styles.summaryCard}><CheckCircle size={24} /><div><p>Approved</p><h2>{approvedCount}</h2></div></div>
        <div className={styles.summaryCard}><XCircle size={24} /><div><p>Rejected</p><h2>{rejectedCount}</h2></div></div>
      </div>

      <section className={styles.content}>
        <div className={styles.toolbar}>
          <div className={styles.searchBox}>
            <Search size={19} />
            <input
              type="search"
              placeholder="Search seller or email..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} aria-label="Filter by seller status">
            <option value="All">All Applications</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {mutationError && <p className={styles.errorMessage} role="alert">{mutationError}</p>}
        {isLoading ? (
          <div className={styles.empty} role="status">Loading sellers...</div>
        ) : isError ? (
          <div className={styles.errorState} role="alert">
            <p>{getApiErrorMessage(error, 'Unable to load sellers.')}</p>
            <button type="button" onClick={() => refetch()} disabled={isFetching}>
              {isFetching ? 'Retrying...' : 'Try again'}
            </button>
          </div>
        ) : (
          <>
            <div className={styles.tableWrapper}>
              <table>
                <thead>
                  <tr><th>Seller</th><th>Email</th><th>Phone</th><th>Applied Date</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {filteredSellers.map((seller) => (
                    <tr key={seller.user_id}>
                      <td>
                        <div className={styles.businessCell}>
                          <div className={styles.avatar}><Store size={19} /></div>
                          <strong>{seller.full_name}</strong>
                        </div>
                      </td>
                      <td>{seller.email}</td>
                      <td>{seller.phone || '—'}</td>
                      <td>{formatDate(seller.created_at)}</td>
                      <td>
                        <span className={`${styles.status} ${styles[seller.seller_status] || ''}`}>
                          {sellerStatusLabel(seller.seller_status)}
                        </span>
                      </td>
                      <td>
                        <div className={styles.actions}>
                          <button className={styles.viewButton} title="View details" aria-label={`View ${seller.full_name}`} onClick={() => setSelectedSeller(seller)}>
                            <Eye size={17} />
                          </button>
                          {seller.seller_status === 'pending' && (
                            <>
                              <button
                                className={styles.approveButton}
                                title="Approve seller"
                                aria-label={`Approve ${seller.full_name}`}
                                disabled={statusMutation.isPending}
                                onClick={() => reviewSeller(seller, 'approved')}
                              >
                                <Check size={17} />
                              </button>
                              <button
                                className={styles.rejectButton}
                                title="Reject seller"
                                aria-label={`Reject ${seller.full_name}`}
                                disabled={statusMutation.isPending}
                                onClick={() => reviewSeller(seller, 'rejected')}
                              >
                                <X size={17} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredSellers.length === 0 && (
                    <tr><td colSpan="6" className={styles.empty}>No seller applications found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <p className={styles.resultCount}>Showing {filteredSellers.length} of {sellers.length} sellers</p>
          </>
        )}
      </section>

      {selectedSeller && (
        <div className={styles.overlay} onClick={() => setSelectedSeller(null)}>
          <div className={styles.modal} onClick={(event) => event.stopPropagation()}>
            <button className={styles.closeButton} onClick={() => setSelectedSeller(null)} aria-label="Close details">×</button>
            <div className={styles.modalIcon}><Store size={28} /></div>
            <h2>{selectedSeller.full_name}</h2>
            <p className={styles.modalSubtitle}>Seller Account Details</p>
            <div className={styles.details}>
              <div><span>Email</span><strong>{selectedSeller.email}</strong></div>
              <div><span>Phone</span><strong>{selectedSeller.phone || '—'}</strong></div>
              <div><span>Applied Date</span><strong>{formatDate(selectedSeller.created_at)}</strong></div>
              <div><span>Status</span><strong>{sellerStatusLabel(selectedSeller.seller_status)}</strong></div>
              <div><span>Account</span><strong>{selectedSeller.is_active ? 'Active' : 'Inactive'}</strong></div>
            </div>
            {mutationError && <p className={styles.errorMessage} role="alert">{mutationError}</p>}
            {selectedSeller.seller_status === 'pending' && (
              <div className={styles.modalActions}>
                <button
                  className={styles.approveModal}
                  disabled={statusMutation.isPending}
                  onClick={() => reviewSeller(selectedSeller, 'approved')}
                >
                  <Check size={17} /> Approve Seller
                </button>
                <button
                  className={styles.rejectModal}
                  disabled={statusMutation.isPending}
                  onClick={() => reviewSeller(selectedSeller, 'rejected')}
                >
                  <X size={17} /> Reject Seller
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminSellers
