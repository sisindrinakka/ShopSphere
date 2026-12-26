
import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { useQueryClient } from '@tanstack/react-query'
import { LogOut, ArrowLeft } from 'lucide-react'

import { clearAuth } from '../../features/auth/authSlice'
import styles from './SellerLogout.module.css'

function SellerLogout() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const queryClient = useQueryClient()

  const handleLogout = () => {
    localStorage.removeItem('token')
    dispatch(clearAuth())
    queryClient.clear()
    navigate('/login', { replace: true })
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
