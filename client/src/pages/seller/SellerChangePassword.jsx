import { useRef, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { LockKeyhole, Eye, EyeOff, Save } from 'lucide-react'

import { changeUserPassword } from '../../services/authService'
import styles from './SellerChangePassword.module.css'

const emptyForm = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
}

function SellerChangePassword() {
  const [formData, setFormData] = useState(emptyForm)
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  })
  const [errors, setErrors] = useState({})
  const [successMessage, setSuccessMessage] = useState('')
  const [serverError, setServerError] = useState('')
  const submitLock = useRef(false)

  const changePasswordMutation = useMutation({
    mutationFn: changeUserPassword,
  })

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
    setErrors((previous) => ({
      ...previous,
      [name]: '',
    }))
    setSuccessMessage('')
    setServerError('')
  }

  const togglePassword = (field) => {
    setShowPasswords((previous) => ({
      ...previous,
      [field]: !previous[field],
    }))
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.currentPassword) {
      newErrors.currentPassword = 'Current password is required'
    }

    if (formData.newPassword.length > 72) {
      newErrors.newPassword =
        'Password must contain no more than 72 characters'
    } else if (formData.newPassword.length < 8) {
      newErrors.newPassword = 'Password must contain at least 8 characters'
    } else if (!/[A-Z]/.test(formData.newPassword)) {
      newErrors.newPassword =
        'Password must contain at least one uppercase letter'
    } else if (!/[0-9]/.test(formData.newPassword)) {
      newErrors.newPassword = 'Password must contain at least one number'
    }

    if (
      formData.newPassword &&
      formData.newPassword === formData.currentPassword
    ) {
      newErrors.newPassword =
        'New password must be different from current password'
    }

    if (formData.confirmPassword !== formData.newPassword) {
      newErrors.confirmPassword = 'Passwords do not match'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (submitLock.current) return

    setSuccessMessage('')
    setServerError('')

    if (!validateForm()) return

    submitLock.current = true

    try {
      const response = await changePasswordMutation.mutateAsync({
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword,
      })

      if (response?.success !== true) {
        setServerError(
          response?.message || 'Password update was not confirmed.',
        )
        return
      }

      setSuccessMessage(
        response.message || 'Password updated successfully.',
      )
      setFormData(emptyForm)
      setShowPasswords({
        current: false,
        new: false,
        confirm: false,
      })
    } catch (requestError) {
      setServerError(
        requestError?.response?.data?.message ||
          'Unable to update password. Please try again.',
      )
    } finally {
      submitLock.current = false
    }
  }

  const renderPasswordField = (label, name, field) => (
    <div className={styles.field}>
      <label htmlFor={name}>{label} *</label>
      <div className={styles.passwordInput}>
        <input
          id={name}
          name={name}
          type={showPasswords[field] ? 'text' : 'password'}
          value={formData[name]}
          onChange={handleChange}
          maxLength={name === 'currentPassword' ? undefined : 72}
          placeholder={`Enter ${label.toLowerCase()}`}
          autoComplete={name === 'currentPassword' ? 'current-password' : 'new-password'}
        />
        <button
          type="button"
          onClick={() => togglePassword(field)}
          aria-label={showPasswords[field] ? 'Hide password' : 'Show password'}
        >
          {showPasswords[field] ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {errors[name] && (
        <span className={styles.error}>{errors[name]}</span>
      )}
    </div>
  )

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

        {serverError && (
          <div className={styles.errorMessage} role="alert">
            {serverError}
          </div>
        )}

        {successMessage && (
          <div className={styles.successMessage} role="status" aria-live="polite">
            {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {renderPasswordField(
            'Current Password',
            'currentPassword',
            'current',
          )}
          {renderPasswordField('New Password', 'newPassword', 'new')}
          {renderPasswordField(
            'Confirm New Password',
            'confirmPassword',
            'confirm',
          )}

          <div className={styles.passwordHint}>
            Password must contain at least 8 characters, one uppercase letter,
            and one number.
          </div>

          <button
            type="submit"
            className={styles.submitButton}
            disabled={changePasswordMutation.isPending}
          >
            <Save size={18} />
            {changePasswordMutation.isPending
              ? 'Updating...'
              : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default SellerChangePassword
