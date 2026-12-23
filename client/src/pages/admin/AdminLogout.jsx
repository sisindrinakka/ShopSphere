
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut, ShieldAlert, X } from 'lucide-react'
import styles from './AdminLogout.module.css'

function AdminLogout() {
  const navigate = useNavigate()
  const [showConfirmation, setShowConfirmation] = useState(true)

  const handleLogout = () => {
    // Actual authentication logout will be connected later.
    navigate('/', { replace: true })
  }

  const handleCancel = () => {
    setShowConfirmation(false)
    navigate('/admin')
  }

  return (
    <div className={styles.logoutPage}>
      <div className={styles.logoutCard}>
        <div className={styles.logoutIcon}>
          <LogOut size={35} />
        </div>

        <h1>Admin Logout</h1>
        <p>
          Are you sure you want to log out of your ShopSphere
          administrator account?
        </p>

        <div className={styles.warning}>
          <ShieldAlert size={19} />
          <span>You will need to log in again to access the admin panel.</span>
        </div>

        {showConfirmation && (
          <div className={styles.actions}>
            <button
              className={styles.cancelButton}
              onClick={handleCancel}
            >
              <X size={17} />
              Cancel
            </button>

            <button
              className={styles.logoutButton}
              onClick={handleLogout}
            >
              <LogOut size={17} />
              Confirm Logout
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminLogout
