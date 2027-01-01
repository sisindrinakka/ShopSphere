import { useRef, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import {
  LockKeyhole,
  Eye,
  EyeOff,
  ShieldCheck,
  Save,
  X,
} from 'lucide-react'
import { changeUserPassword } from '../../services/authService'
import styles from './AdminChangePassword.module.css'

const emptyForm = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
}

function AdminChangePassword() {
  const [formData, setFormData] = useState(emptyForm)
  const [visible, setVisible] = useState({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  })
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const submitLock = useRef(false)
  const passwordMutation = useMutation({ mutationFn: changeUserPassword })

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((previous) => ({ ...previous, [name]: value }))
    setError('')
    setMessage('')
  }

  const toggleVisibility = (field) => {
    setVisible((previous) => ({ ...previous, [field]: !previous[field] }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitLock.current) return
    setError('')
    setMessage('')

    if (!formData.currentPassword) {
      setError('Current password is required.')
      return
    }
    if (formData.newPassword.length < 8 || formData.newPassword.length > 72) {
      setError('New password must contain between 8 and 72 characters.')
      return
    }
    if (!/[A-Z]/.test(formData.newPassword) || !/[0-9]/.test(formData.newPassword)) {
      setError('New password must contain at least one uppercase letter and one number.')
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

    submitLock.current = true
    try {
      const response = await passwordMutation.mutateAsync({
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword,
      })
      if (response?.success !== true) {
        setError(response?.message || 'Password update was not confirmed.')
        return
      }
      setMessage(response.message || 'Password updated successfully.')
      setFormData(emptyForm)
      setVisible({
        currentPassword: false,
        newPassword: false,
        confirmPassword: false,
      })
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          'Unable to update password. Please try again.',
      )
    } finally {
      submitLock.current = false
    }
  }

  const handleCancel = () => {
    setFormData(emptyForm)
    setError('')
    setMessage('')
  }

  const passwordFields = [
    { name: 'currentPassword', label: 'Current Password', placeholder: 'Enter current password' },
    { name: 'newPassword', label: 'New Password', placeholder: 'Enter new password' },
    { name: 'confirmPassword', label: 'Confirm New Password', placeholder: 'Re-enter new password' },
  ]

  return (
    <div className={styles.passwordPage}>
      <div className={styles.pageHeader}>
        <h1>Change Password</h1>
        <p>Update your administrator account password.</p>
      </div>
      <div className={styles.passwordCard}>
        <div className={styles.cardHeading}>
          <div className={styles.headingIcon}><ShieldCheck size={25} /></div>
          <div><h2>Security Settings</h2><p>Enter your current password and choose a new one.</p></div>
        </div>
        {message && <div className={styles.successMessage} role="status">{message}</div>}
        {error && <div className={styles.errorMessage} role="alert">{error}</div>}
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
                  maxLength={field.name === 'currentPassword' ? 72 : 72}
                  autoComplete={field.name === 'currentPassword' ? 'current-password' : 'new-password'}
                  required
                />
                <button
                  type="button"
                  className={styles.visibilityButton}
                  onClick={() => toggleVisibility(field.name)}
                  aria-label={visible[field.name] ? 'Hide password' : 'Show password'}
                >
                  {visible[field.name] ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>
          ))}
          <div className={styles.passwordHint}>
            <ShieldCheck size={17} />
            <p>Use 8–72 characters, including at least one uppercase letter and one number.</p>
          </div>
          <div className={styles.formActions}>
            <button type="button" className={styles.cancelButton} onClick={handleCancel}>
              <X size={17} />Cancel
            </button>
            <button type="submit" className={styles.saveButton} disabled={passwordMutation.isPending}>
              <Save size={17} />{passwordMutation.isPending ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AdminChangePassword
