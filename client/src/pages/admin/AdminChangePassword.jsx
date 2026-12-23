
import { useState } from 'react'
import {
  LockKeyhole,
  Eye,
  EyeOff,
  ShieldCheck,
  Save,
  X,
} from 'lucide-react'
import styles from './AdminChangePassword.module.css'

function AdminChangePassword() {
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const [visible, setVisible] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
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

  const toggleVisibility = (field) => {
    setVisible((previous) => ({
      ...previous,
      [field]: !previous[field],
    }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setMessage('')
    setError('')

    if (formData.newPassword.length < 8) {
      setError('New password must contain at least 8 characters.')
      return
    }

    if (formData.newPassword === formData.currentPassword) {
      setError('New password must be different from current password.')
      return
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setError('New password and confirm password do not match.')
      return
    }

    setMessage('Password validation successful. Backend update will be connected later.')

    setFormData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    })
  }

  const handleCancel = () => {
    setFormData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    })
    setMessage('')
    setError('')
  }

  const passwordFields = [
    {
      name: 'currentPassword',
      label: 'Current Password',
      placeholder: 'Enter current password',
    },
    {
      name: 'newPassword',
      label: 'New Password',
      placeholder: 'Enter new password',
    },
    {
      name: 'confirmPassword',
      label: 'Confirm New Password',
      placeholder: 'Re-enter new password',
    },
  ]

  return (
    <div className={styles.passwordPage}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Change Password</h1>
          <p>Update your administrator account password.</p>
        </div>
      </div>

      <div className={styles.passwordCard}>
        <div className={styles.cardHeading}>
          <div className={styles.headingIcon}>
            <ShieldCheck size={25} />
          </div>

          <div>
            <h2>Security Settings</h2>
            <p>Choose a strong password to protect your account.</p>
          </div>
        </div>

        {message && (
          <div className={styles.successMessage}>{message}</div>
        )}

        {error && (
          <div className={styles.errorMessage}>{error}</div>
        )}

        <form onSubmit={handleSubmit}>
          {passwordFields.map((field) => (
            <div className={styles.formGroup} key={field.name}>
              <label htmlFor={field.name}>{field.label}</label>

              <div className={styles.inputWrapper}>
                <LockKeyhole size={18} />

                <input
                  id={field.name}
                  type={visible[field.name] ? 'text' : 'password'}
                  name={field.name}
                  placeholder={field.placeholder}
                  value={formData[field.name]}
                  onChange={handleChange}
                  required
                  autoComplete="off"
                />

                <button
                  type="button"
                  className={styles.visibilityButton}
                  onClick={() => toggleVisibility(field.name)}
                  aria-label={
                    visible[field.name] ? 'Hide password' : 'Show password'
                  }
                >
                  {visible[field.name] ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>
          ))}

          <div className={styles.passwordHint}>
            <ShieldCheck size={17} />
            <p>
              Use at least 8 characters. Avoid reusing your current password.
            </p>
          </div>

          <div className={styles.formActions}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={handleCancel}
            >
              <X size={17} />
              Cancel
            </button>

            <button type="submit" className={styles.saveButton}>
              <Save size={17} />
              Update Password
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AdminChangePassword
