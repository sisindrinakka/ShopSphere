
import { useState } from 'react'
import { LockKeyhole, Eye, EyeOff, Save } from 'lucide-react'
import styles from './SellerChangePassword.module.css'

function SellerChangePassword() {
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  })

  const [errors, setErrors] = useState({})
  const [successMessage, setSuccessMessage] = useState('')

  const handleChange = event => {
    const { name, value } = event.target

    setFormData(prev => ({
      ...prev,
      [name]: value,
    }))

    setErrors(prev => ({
      ...prev,
      [name]: '',
    }))

    setSuccessMessage('')
  }

  const togglePassword = field => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field],
    }))
  }

  const handleSubmit = event => {
    event.preventDefault()

    const newErrors = {}

    if (!formData.currentPassword) {
      newErrors.currentPassword = 'Current password is required'
    }

    if (formData.newPassword.length < 8) {
      newErrors.newPassword = 'Password must contain at least 8 characters'
    }

    if (formData.newPassword === formData.currentPassword) {
      newErrors.newPassword = 'New password must be different'
    }

    if (formData.confirmPassword !== formData.newPassword) {
      newErrors.confirmPassword = 'Passwords do not match'
    }

    setErrors(newErrors)

    if (Object.keys(newErrors).length === 0) {
      console.log('Password change form submitted')

      setSuccessMessage('Password updated successfully!')

      setFormData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      })
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1>Change Password</h1>
        <p>Keep your seller account secure by updating your password.</p>
      </div>

      <div className={styles.passwordCard}>
        <div className={styles.cardHeader}>
          <div className={styles.lockIcon}>
            <LockKeyhole size={24} />
          </div>
          <div>
            <h2>Update Your Password</h2>
            <p>Enter your current password and choose a new one.</p>
          </div>
        </div>

        {successMessage && (
          <div className={styles.successMessage}>
            {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className={styles.field}>
            <label htmlFor="currentPassword">Current Password *</label>
            <div className={styles.passwordInput}>
              <input
                id="currentPassword"
                name="currentPassword"
                type={showPasswords.current ? 'text' : 'password'}
                value={formData.currentPassword}
                onChange={handleChange}
                placeholder="Enter current password"
              />
              <button
                type="button"
                onClick={() => togglePassword('current')}
                aria-label="Toggle current password visibility"
              >
                {showPasswords.current ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.currentPassword && (
              <span className={styles.error}>{errors.currentPassword}</span>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="newPassword">New Password *</label>
            <div className={styles.passwordInput}>
              <input
                id="newPassword"
                name="newPassword"
                type={showPasswords.new ? 'text' : 'password'}
                value={formData.newPassword}
                onChange={handleChange}
                placeholder="Enter new password"
              />
              <button
                type="button"
                onClick={() => togglePassword('new')}
                aria-label="Toggle new password visibility"
              >
                {showPasswords.new ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.newPassword && (
              <span className={styles.error}>{errors.newPassword}</span>
            )}
          </div>

          <div className={styles.field}>
            <label htmlFor="confirmPassword">Confirm New Password *</label>
            <div className={styles.passwordInput}>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showPasswords.confirm ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm new password"
              />
              <button
                type="button"
                onClick={() => togglePassword('confirm')}
                aria-label="Toggle confirm password visibility"
              >
                {showPasswords.confirm ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.confirmPassword && (
              <span className={styles.error}>{errors.confirmPassword}</span>
            )}
          </div>

          <div className={styles.passwordHint}>
            Password must contain at least 8 characters.
          </div>

          <button type="submit" className={styles.submitButton}>
            <Save size={18} />
            Update Password
          </button>
        </form>
      </div>
    </div>
  )
}

export default SellerChangePassword
