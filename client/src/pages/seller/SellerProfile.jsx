import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { UserRound, Mail, Phone, ShieldCheck, Save } from 'lucide-react'

import { getUserProfile } from '../../services/authService'
import { updateSellerProfile } from '../../services/sellerProfileService'
import styles from './SellerProfile.module.css'

const getApiErrorMessage = (error, fallback) =>
  error?.response?.data?.message ||
  fallback

function SellerProfileForm({ profile }) {
  const queryClient = useQueryClient()
  const [formData, setFormData] = useState({
    fullName: profile.fullName || '',
    phone: profile.phone || '',
  })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [messageError, setMessageError] = useState('')

  const updateMutation = useMutation({
    mutationFn: updateSellerProfile,
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({
        queryKey: ['profile'],
      })
      setMessage(response.message || 'Profile updated successfully.')
      setMessageError('')
    },
    onError: (mutationError) => {
      setMessage('')
      setMessageError(
        getApiErrorMessage(
          mutationError,
          'Unable to update profile. Please try again.',
        ),
      )
    },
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
    setMessage('')
    setMessageError('')
  }

  const validateForm = () => {
    const nextErrors = {}

    if (!formData.fullName.trim()) {
      nextErrors.fullName = 'Full name is required.'
    } else if (formData.fullName.trim().length < 3) {
      nextErrors.fullName = 'Name must contain at least 3 characters.'
    } else if (formData.fullName.trim().length > 100) {
      nextErrors.fullName = 'Name must contain no more than 100 characters.'
    }

    if (formData.phone.trim().length > 20) {
      nextErrors.phone = 'Phone number must contain no more than 20 characters.'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!validateForm()) return

    updateMutation.mutate({
      fullName: formData.fullName.trim(),
      phone: formData.phone.trim() || null,
    })
  }

  const roleLabel = profile.role
    ? `${profile.role.charAt(0).toUpperCase()}${profile.role.slice(1)}`
    : 'Seller'
  const statusLabel = profile.sellerStatus
    ? `${profile.sellerStatus.charAt(0).toUpperCase()}${profile.sellerStatus.slice(1)}`
    : 'Not provided'

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1>My Profile</h1>
        <p>Manage your seller account information.</p>
      </div>

      <div className={styles.profileCard}>
        <div className={styles.avatarSection}>
          <div className={styles.avatar}>
            <UserRound size={38} />
          </div>
          <div>
            <h2>{formData.fullName || 'Name not provided'}</h2>
            <p>{profile.email || 'Email not provided'}</p>
            <span className={styles.approvedBadge}>
              {statusLabel === 'Approved'
                ? 'Approved Seller'
                : `${statusLabel} Seller`}
            </span>
          </div>
        </div>
      </div>

      <form className={styles.form} onSubmit={handleSubmit}>
        {message && (
          <div className={styles.successMessage} role="status" aria-live="polite">
            {message}
          </div>
        )}
        {messageError && (
          <div className={styles.errorMessage} role="alert">
            {messageError}
          </div>
        )}

        <section className={styles.formSection}>
          <div className={styles.sectionTitle}>
            <UserRound size={20} />
            <h2>Personal Information</h2>
          </div>

          <div className={styles.formGrid}>
            <div className={styles.field}>
              <label htmlFor="fullName">Full Name</label>
              <input
                id="fullName"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                maxLength={100}
                required
              />
              {errors.fullName && (
                <span className={styles.error}>{errors.fullName}</span>
              )}
            </div>

            <div className={styles.field}>
              <label htmlFor="email">
                <Mail size={15} />
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={profile.email || 'Not provided'}
                disabled
                readOnly
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="phone">
                <Phone size={15} />
                Phone Number
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                maxLength={20}
                placeholder="Enter phone number"
              />
              {errors.phone && (
                <span className={styles.error}>{errors.phone}</span>
              )}
            </div>

            <div className={styles.field}>
              <label htmlFor="role">
                <ShieldCheck size={15} />
                Account Role
              </label>
              <input
                id="role"
                value={roleLabel}
                disabled
                readOnly
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="sellerStatus">Seller Status</label>
              <input
                id="sellerStatus"
                value={statusLabel}
                disabled
                readOnly
              />
            </div>
          </div>
        </section>

        <div className={styles.formActions}>
          <button
            type="submit"
            className={styles.saveButton}
            disabled={updateMutation.isPending}
          >
            <Save size={18} />
            {updateMutation.isPending ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  )
}

function SellerProfile() {
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['profile'],
    queryFn: getUserProfile,
  })

  if (isLoading) {
    return (
      <div className={styles.page}>
        <div className={styles.profileState}>Loading seller profile...</div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className={styles.page}>
        <div className={styles.profileState} role="alert">
          <p>
            {getApiErrorMessage(
              error,
              'Unable to load seller profile.',
            )}
          </p>
          <button type="button" onClick={() => refetch()}>
            Try Again
          </button>
        </div>
      </div>
    )
  }

  const profile = data?.user
  if (!profile) {
    return (
      <div className={styles.page}>
        <div className={styles.profileState}>
          Profile information is unavailable.
        </div>
      </div>
    )
  }

  return (
    <SellerProfileForm
      key={profile.userId}
      profile={profile}
    />
  )
}

export default SellerProfile
