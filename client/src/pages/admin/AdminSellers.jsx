
import { useState } from 'react'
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
import styles from './AdminSellers.module.css'

const initialSellers = [
  {
    id: 1,
    name: 'Tech World',
    owner: 'Rahul Kumar',
    email: 'tech@example.com',
    phone: '9876543210',
    category: 'Electronics',
    date: '22 Dec 2026',
    status: 'Pending',
  },
  {
    id: 2,
    name: 'Fashion Hub',
    owner: 'Priya Sharma',
    email: 'fashion@example.com',
    phone: '9876543211',
    category: 'Fashion',
    date: '21 Dec 2026',
    status: 'Pending',
  },
  {
    id: 3,
    name: 'Home Essentials',
    owner: 'Arjun Reddy',
    email: 'home@example.com',
    phone: '9876543212',
    category: 'Home & Kitchen',
    date: '19 Dec 2026',
    status: 'Approved',
  },
  {
    id: 4,
    name: 'Sports Corner',
    owner: 'Sneha Rao',
    email: 'sports@example.com',
    phone: '9876543213',
    category: 'Sports',
    date: '18 Dec 2026',
    status: 'Rejected',
  },
]

function AdminSellers() {
  const [sellers, setSellers] = useState(initialSellers)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedSeller, setSelectedSeller] = useState(null)

  const updateStatus = (id, status) => {
    setSellers((previous) =>
      previous.map((seller) =>
        seller.id === id ? { ...seller, status } : seller,
      ),
    )
    setSelectedSeller(null)
  }

  const filteredSellers = sellers.filter((seller) => {
    const matchesSearch =
      seller.name.toLowerCase().includes(search.toLowerCase()) ||
      seller.owner.toLowerCase().includes(search.toLowerCase()) ||
      seller.email.toLowerCase().includes(search.toLowerCase())

    const matchesStatus =
      statusFilter === 'All' || seller.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const pendingCount = sellers.filter((s) => s.status === 'Pending').length
  const approvedCount = sellers.filter((s) => s.status === 'Approved').length
  const rejectedCount = sellers.filter((s) => s.status === 'Rejected').length

  return (
    <div className={styles.page}>
      <div className={styles.heading}>
        <div>
          <h1>Seller Management</h1>
          <p>Review seller applications and manage seller approvals.</p>
        </div>
      </div>

      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}>
          <Store size={24} />
          <div><p>Total Sellers</p><h2>{sellers.length}</h2></div>
        </div>
        <div className={styles.summaryCard}>
          <Clock size={24} />
          <div><p>Pending</p><h2>{pendingCount}</h2></div>
        </div>
        <div className={styles.summaryCard}>
          <CheckCircle size={24} />
          <div><p>Approved</p><h2>{approvedCount}</h2></div>
        </div>
        <div className={styles.summaryCard}>
          <XCircle size={24} />
          <div><p>Rejected</p><h2>{rejectedCount}</h2></div>
        </div>
      </div>

      <section className={styles.content}>
        <div className={styles.toolbar}>
          <div className={styles.searchBox}>
            <Search size={19} />
            <input
              type="text"
              placeholder="Search seller, owner or email..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All Applications</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>

        <div className={styles.tableWrapper}>
          <table>
            <thead>
              <tr>
                <th>Business</th>
                <th>Owner</th>
                <th>Category</th>
                <th>Applied Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSellers.map((seller) => (
                <tr key={seller.id}>
                  <td>
                    <div className={styles.businessCell}>
                      <div className={styles.avatar}>
                        <Store size={19} />
                      </div>
                      <div>
                        <strong>{seller.name}</strong>
                        <small>{seller.email}</small>
                      </div>
                    </div>
                  </td>
                  <td>{seller.owner}</td>
                  <td>{seller.category}</td>
                  <td>{seller.date}</td>
                  <td>
                    <span
                      className={`${styles.status} ${
                        seller.status === 'Approved'
                          ? styles.approved
                          : seller.status === 'Rejected'
                            ? styles.rejected
                            : styles.pending
                      }`}
                    >
                      {seller.status}
                    </span>
                  </td>
                  <td>
                    <div className={styles.actions}>
                      <button
                        className={styles.viewButton}
                        title="View details"
                        onClick={() => setSelectedSeller(seller)}
                      >
                        <Eye size={17} />
                      </button>

                      {seller.status === 'Pending' && (
                        <>
                          <button
                            className={styles.approveButton}
                            title="Approve seller"
                            onClick={() => updateStatus(seller.id, 'Approved')}
                          >
                            <Check size={17} />
                          </button>
                          <button
                            className={styles.rejectButton}
                            title="Reject seller"
                            onClick={() => updateStatus(seller.id, 'Rejected')}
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
                <tr>
                  <td colSpan="6" className={styles.empty}>
                    No seller applications found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <p className={styles.resultCount}>
          Showing {filteredSellers.length} of {sellers.length} sellers
        </p>
      </section>

      {selectedSeller && (
        <div
          className={styles.overlay}
          onClick={() => setSelectedSeller(null)}
        >
          <div
            className={styles.modal}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className={styles.closeButton}
              onClick={() => setSelectedSeller(null)}
            >
              ×
            </button>

            <div className={styles.modalIcon}>
              <Store size={28} />
            </div>
            <h2>{selectedSeller.name}</h2>
            <p className={styles.modalSubtitle}>Seller Application Details</p>

            <div className={styles.details}>
              <div><span>Owner</span><strong>{selectedSeller.owner}</strong></div>
              <div><span>Email</span><strong>{selectedSeller.email}</strong></div>
              <div><span>Phone</span><strong>{selectedSeller.phone}</strong></div>
              <div><span>Category</span><strong>{selectedSeller.category}</strong></div>
              <div><span>Applied Date</span><strong>{selectedSeller.date}</strong></div>
              <div><span>Status</span><strong>{selectedSeller.status}</strong></div>
            </div>

            {selectedSeller.status === 'Pending' && (
              <div className={styles.modalActions}>
                <button
                  className={styles.approveModal}
                  onClick={() => updateStatus(selectedSeller.id, 'Approved')}
                >
                  <Check size={17} /> Approve Seller
                </button>
                <button
                  className={styles.rejectModal}
                  onClick={() => updateStatus(selectedSeller.id, 'Rejected')}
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
