import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useSelector } from 'react-redux'
import {
  UserRound,
  Mail,
  Phone,
  CalendarDays,
  MapPin,
  Package,
  LockKeyhole,
  ShieldCheck,
} from 'lucide-react'

import { getUserProfile } from '../../services/authService'
import styles from './CustomerProfile.module.css'

const formatDate = (value) => {
  if (!value) {
    return 'Not provided'
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Not provided'
  }

  return new Intl.DateTimeFormat('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date)
}

function CustomerProfile() {
  const userId = useSelector((state) => state.auth.user?.userId)
  const {
    data: profileResponse,
    error,
    isError,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['profile', userId],
    queryFn: getUserProfile,
    enabled: Boolean(userId),
  })

  const profile = profileResponse?.user
  const fullName = profile?.fullName || ''
  const role = profile?.role
    ? `${profile.role.charAt(0).toUpperCase()}${profile.role.slice(1)}`
    : 'Not provided'
  const errorMessage =
    error?.response?.data?.message || 'Unable to load your profile. Please try again.'

  return (
    <div className={styles.profilePage}>
      <div className={styles.pageHeader}>
        <div>
          <h1>My Profile</h1>
          <p>View your personal information and account details.</p>
        </div>
      </div>

      {isLoading && (
        <div className={styles.profileState} aria-live="polite">
          Loading your profile...
        </div>
      )}

      {isError && (
        <div className={`${styles.profileState} ${styles.profileError}`} role="alert">
          <p>{errorMessage}</p>
          <button
            type="button"
            className={styles.retryButton}
            onClick={() => refetch()}
          >
            Try again
          </button>
        </div>
      )}

      {!isLoading && !isError && !profile && (
        <div className={styles.profileState}>
          Profile information is unavailable.
        </div>
      )}

      {profile && (
        <>
          <div className={styles.profileContainer}>
            <section className={styles.profileCard}>
              <div className={styles.profileTop}>
                <div className={styles.avatar}>
                  {fullName.trim().charAt(0).toUpperCase() || (
                    <UserRound size={35} aria-hidden="true" />
                  )}
                </div>

                <div className={styles.profileIdentity}>
                  <h2>{fullName || 'Name not provided'}</h2>
                  <p>{profile.email || 'Email not provided'}</p>
                  <span>
                    <ShieldCheck size={14} />
                    {role === 'Not provided' ? role : `${role} Account`}
                  </span>
                </div>
              </div>

              <div className={styles.quickLinks}>
                <Link to="/customer/orders">
                  <Package size={19} />
                  <span>My Orders</span>
                </Link>

                <Link to="/customer/addresses">
                  <MapPin size={19} />
                  <span>Manage Addresses</span>
                </Link>

                <Link to="/customer/change-password">
                  <LockKeyhole size={19} />
                  <span>Change Password</span>
                </Link>
              </div>
            </section>

            <section className={styles.detailsCard}>
              <div className={styles.sectionHeader}>
                <div>
                  <h2>Personal Information</h2>
                  <p>Account information associated with your profile.</p>
                </div>
              </div>

              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label htmlFor="fullName">
                    <UserRound size={16} />
                    Full Name
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    value={fullName || 'Not provided'}
                    disabled
                    readOnly
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="email">
                    <Mail size={16} />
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

                <div className={styles.formGroup}>
                  <label htmlFor="phone">
                    <Phone size={16} />
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    type="text"
                    value={profile.phone || 'Not provided'}
                    disabled
                    readOnly
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="role">
                    <ShieldCheck size={16} />
                    Account Role
                  </label>
                  <input
                    id="role"
                    type="text"
                    value={role}
                    disabled
                    readOnly
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="createdAt">
                    <CalendarDays size={16} />
                    Account Created
                  </label>
                  <input
                    id="createdAt"
                    type="text"
                    value={formatDate(profile.createdAt)}
                    disabled
                    readOnly
                  />
                </div>
              </div>
            </section>
          </div>

          <div className={styles.accountNote}>
            <ShieldCheck size={20} />
            <div>
              <strong>Your account information</strong>
              <p>
                These details are loaded securely from the account associated
                with your current sign-in.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default CustomerProfile
