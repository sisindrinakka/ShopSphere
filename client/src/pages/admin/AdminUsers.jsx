
import { useState } from 'react'
import {
  Search,
  Users,
  UserRound,
  Store,
  Eye,
  Ban,
  CheckCircle,
} from 'lucide-react'
import styles from './AdminUsers.module.css'

const initialUsers = [
  { id: 1, name: 'Rahul Kumar', email: 'rahul@example.com', phone: '9876543210', role: 'Customer', status: 'Active', date: '18 Dec 2026' },
  { id: 2, name: 'Priya Sharma', email: 'priya@example.com', phone: '9876543211', role: 'Customer', status: 'Active', date: '17 Dec 2026' },
  { id: 3, name: 'Tech World', email: 'tech@example.com', phone: '9876543212', role: 'Seller', status: 'Active', date: '16 Dec 2026' },
  { id: 4, name: 'Arjun Reddy', email: 'arjun@example.com', phone: '9876543213', role: 'Customer', status: 'Inactive', date: '15 Dec 2026' },
  { id: 5, name: 'Fashion Hub', email: 'fashion@example.com', phone: '9876543214', role: 'Seller', status: 'Active', date: '14 Dec 2026' },
  { id: 6, name: 'Sneha Rao', email: 'sneha@example.com', phone: '9876543215', role: 'Customer', status: 'Active', date: '12 Dec 2026' },
]

function AdminUsers() {
  const [users, setUsers] = useState(initialUsers)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedUser, setSelectedUser] = useState(null)

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase())

    const matchesRole = roleFilter === 'All' || user.role === roleFilter
    const matchesStatus = statusFilter === 'All' || user.status === statusFilter

    return matchesSearch && matchesRole && matchesStatus
  })

  const toggleStatus = (id) => {
    setUsers((previousUsers) =>
      previousUsers.map((user) =>
        user.id === id
          ? { ...user, status: user.status === 'Active' ? 'Inactive' : 'Active' }
          : user,
      ),
    )
  }

  const customerCount = users.filter((user) => user.role === 'Customer').length
  const sellerCount = users.filter((user) => user.role === 'Seller').length
  const activeCount = users.filter((user) => user.status === 'Active').length

  return (
    <div className={styles.page}>
      <div className={styles.heading}>
        <div>
          <h1>Users Management</h1>
          <p>Manage customer and seller accounts on ShopSphere.</p>
        </div>
      </div>

      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}>
          <Users size={24} />
          <div><p>Total Users</p><h2>{users.length}</h2></div>
        </div>
        <div className={styles.summaryCard}>
          <UserRound size={24} />
          <div><p>Customers</p><h2>{customerCount}</h2></div>
        </div>
        <div className={styles.summaryCard}>
          <Store size={24} />
          <div><p>Sellers</p><h2>{sellerCount}</h2></div>
        </div>
        <div className={styles.summaryCard}>
          <CheckCircle size={24} />
          <div><p>Active Users</p><h2>{activeCount}</h2></div>
        </div>
      </div>

      <section className={styles.content}>
        <div className={styles.toolbar}>
          <div className={styles.searchBox}>
            <Search size={19} />
            <input
              type="text"
              placeholder="Search name or email..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}>
            <option value="All">All Roles</option>
            <option value="Customer">Customers</option>
            <option value="Seller">Sellers</option>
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
                <th>User</th>
                <th>Phone</th>
                <th>Role</th>
                <th>Joined Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td>
                    <div className={styles.userCell}>
                      <div className={styles.avatar}>{user.name.charAt(0)}</div>
                      <div>
                        <strong>{user.name}</strong>
                        <small>{user.email}</small>
                      </div>
                    </div>
                  </td>
                  <td>{user.phone}</td>
                  <td>
                    <span className={`${styles.role} ${user.role === 'Seller' ? styles.seller : styles.customer}`}>
                      {user.role}
                    </span>
                  </td>
                  <td>{user.date}</td>
                  <td>
                    <span className={`${styles.status} ${user.status === 'Active' ? styles.active : styles.inactive}`}>
                      {user.status}
                    </span>
                  </td>
                  <td>
                    <div className={styles.actions}>
                      <button
                        className={styles.viewButton}
                        title="View user"
                        onClick={() => setSelectedUser(user)}
                      >
                        <Eye size={17} />
                      </button>
                      <button
                        className={user.status === 'Active' ? styles.deactivateButton : styles.activateButton}
                        title={user.status === 'Active' ? 'Deactivate user' : 'Activate user'}
                        onClick={() => toggleStatus(user.id)}
                      >
                        {user.status === 'Active' ? <Ban size={17} /> : <CheckCircle size={17} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan="6" className={styles.empty}>No users found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <p className={styles.resultCount}>
          Showing {filteredUsers.length} of {users.length} users
        </p>
      </section>

      {selectedUser && (
        <div className={styles.modalOverlay} onClick={() => setSelectedUser(null)}>
          <div className={styles.modal} onClick={(event) => event.stopPropagation()}>
            <button className={styles.closeButton} onClick={() => setSelectedUser(null)}>×</button>
            <h2>User Details</h2>
            <div className={styles.modalAvatar}>{selectedUser.name.charAt(0)}</div>
            <h3>{selectedUser.name}</h3>
            <p>{selectedUser.email}</p>
            <div className={styles.details}>
              <div><span>Phone</span><strong>{selectedUser.phone}</strong></div>
              <div><span>Role</span><strong>{selectedUser.role}</strong></div>
              <div><span>Status</span><strong>{selectedUser.status}</strong></div>
              <div><span>Joined</span><strong>{selectedUser.date}</strong></div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminUsers
