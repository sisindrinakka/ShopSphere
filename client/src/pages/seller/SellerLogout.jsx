
import { useNavigate } from 'react-router-dom'
import { LogOut, ArrowLeft } from 'lucide-react'
import styles from './SellerLogout.module.css'

function SellerLogout() {
  const navigate = useNavigate()

  const handleLogout = () => {
    navigate('/')
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.icon}>
          <LogOut size={34} />
        </div>

        <h1>Logout Confirmation</h1>

        <p>
          Are you sure you want to logout from your ShopSphere Seller Account?
        </p>

        <div className={styles.actions}>
          <button
            className={styles.cancelButton}
            onClick={() => navigate('/seller')}
          >
            <ArrowLeft size={18} />
            Cancel
          </button>

          <button
            className={styles.logoutButton}
            onClick={handleLogout}
          >
            <LogOut size={18} />
            Yes, Logout
          </button>
        </div>
      </div>
    </div>
  )
}

export default SellerLogout
