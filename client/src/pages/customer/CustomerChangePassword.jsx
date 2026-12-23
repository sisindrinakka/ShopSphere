
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowLeft,
  CheckCircle,
} from 'lucide-react'

import styles from './CustomerChangePassword.module.css'

function CustomerChangePassword() {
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

  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))

    setMessage('')
    setError('')
  }

  const togglePassword = (field) => {
    setShowPasswords((previous) => ({
      ...previous,
      [field]: !previous[field],
    }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (
      !formData.currentPassword ||
      !formData.newPassword ||
      !formData.confirmPassword
    ) {
      setError('Please fill in all password fields.')
      return
    }

    if (formData.newPassword.length < 8) {
      setError('New password must contain at least 8 characters.')
      return
    }

    if (!/[A-Z]/.test(formData.newPassword)) {
      setError('Password must contain at least one uppercase letter.')
      return
    }

    if (!/[0-9]/.test(formData.newPassword)) {
      setError('Password must contain at least one number.')
      return
    }

    if (formData.currentPassword === formData.newPassword) {
      setError('New password must be different from current password.')
      return
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setError('New password and confirm password do not match.')
      return
    }

    setError('')
    setMessage('Password changed successfully!')

    setFormData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    })
  }

  const renderPasswordField = (label, name, field) => (
    <div className={styles.formGroup}>
      <label htmlFor={name}>{label}</label>

      <div className={styles.passwordInput}>
        <input
          id={name}
          type={showPasswords[field] ? 'text' : 'password'}
          name={name}
          value={formData[name]}
          onChange={handleChange}
          placeholder={`Enter ${label.toLowerCase()}`}
        />

        <button
          type="button"
          className={styles.eyeButton}
          onClick={() => togglePassword(field)}
          aria-label={showPasswords[field] ? 'Hide password' : 'Show password'}
        >
          {showPasswords[field] ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </div>
    </div>
  )

  return (
    <div className={styles.page}>
      <div className={styles.breadcrumb}>
        <Link to="/customer/profile">
          <ArrowLeft size={16} />
          Back to Profile
        </Link>
      </div>

      <div className={styles.pageHeader}>
        <div className={styles.headingIcon}>
          <LockKeyhole size={25} />
        </div>

        <div>
          <h1>Change Password</h1>
          <p>Keep your ShopSphere account secure.</p>
        </div>
      </div>

      <div className={styles.passwordCard}>
        <div className={styles.cardHeader}>
          <h2>Update Your Password</h2>
          <p>
            Choose a strong password that you don't use on other websites.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {renderPasswordField('Current Password', 'currentPassword', 'current')}

          {renderPasswordField('New Password', 'newPassword', 'new')}

          {renderPasswordField(
            'Confirm New Password',
            'confirmPassword',
            'confirm',
          )}

          <div className={styles.passwordRules}>
            <h3>Password requirements</h3>
            <p>At least 8 characters</p>
            <p>At least one uppercase letter</p>
            <p>At least one number</p>
          </div>

          {error && <div className={styles.errorMessage}>{error}</div>}

          {message && (
            <div className={styles.successMessage}>
              <CheckCircle size={18} />
              {message}
            </div>
          )}

          <button type="submit" className={styles.submitButton}>
            Change Password
          </button>
        </form>
      </div>
    </div>
  )
}

export default CustomerChangePassword
