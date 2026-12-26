
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { useQueryClient } from '@tanstack/react-query'
import { LogOut, ShieldCheck, X } from 'lucide-react'

import { clearAuth } from '../../features/auth/authSlice'
import styles from './CustomerLogout.module.css'

function CustomerLogout() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const queryClient = useQueryClient()
  const [showConfirmation, setShowConfirmation] = useState(true)

  const handleLogout = () => {
    // Remove JWT token from localStorage
    localStorage.removeItem('token')

    // Clear Redux authentication state
    dispatch(clearAuth())

    // Remove cached customer data before another account can sign in.
    queryClient.clear()

    // Navigate to Landing Page
    navigate('/', { replace: true })
  }

  const handleCancel = () => {
    setShowConfirmation(false)
    navigate('/customer', { replace: true })
  }

  return (
    <div className={styles.page}>
      {showConfirmation && (
        <div className={styles.overlay}>
          <div className={styles.modal}>
            <button
              type="button"
              className={styles.closeButton}
              onClick={handleCancel}
              aria-label="Close confirmation"
            >
              <X size={20} />
            </button>

            <div className={styles.iconWrapper}>
              <LogOut size={30} />
            </div>

            <h1>Ready to Leave?</h1>

            <p>
              Are you sure you want to log out of your ShopSphere account?
            </p>

            <div className={styles.securityNote}>
              <ShieldCheck size={18} />
              Your account and personal information remain secure.
            </div>

            <div className={styles.actions}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={handleCancel}
              >
                Stay Logged In
              </button>

              <button
                type="button"
                className={styles.logoutButton}
                onClick={handleLogout}
              >
                <LogOut size={17} />
                Yes, Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CustomerLogout
