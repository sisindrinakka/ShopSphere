import { useQuery } from '@tanstack/react-query'
import { Mail, Phone, ShieldCheck, UserRound } from 'lucide-react'
import { getUserProfile } from '../../services/authService'
import styles from './AdminProfile.module.css'

const getApiErrorMessage = (error) =>
  error?.response?.data?.message || 'Unable to load administrator profile.'

function AdminProfile() {
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['profile'],
    queryFn: getUserProfile,
  })
  const profile = data?.user

  if (isLoading) {
    return <div className={styles.profileState} role="status">Loading administrator profile...</div>
  }

  if (isError || !profile) {
    return (
      <div className={styles.profileState} role={isError ? 'alert' : 'status'}>
        <p>{isError ? getApiErrorMessage(error) : 'Profile information is unavailable.'}</p>
        {isError && (
          <button type="button" onClick={() => refetch()} disabled={isFetching}>
            {isFetching ? 'Retrying...' : 'Try again'}
          </button>
        )}
      </div>
    )
  }

  return (
    <div className={styles.profilePage}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Admin Profile</h1>
          <p>View your administrator account information.</p>
        </div>
      </div>

      <div className={styles.profileCard}>
        <div className={styles.profileBanner}>
          <div className={styles.avatar}><UserRound size={48} /></div>
          <div className={styles.profileHeading}>
            <h2>{profile.fullName || 'Name unavailable'}</h2>
            <span><ShieldCheck size={15} />Administrator</span>
          </div>
        </div>

        <div className={styles.profileForm}>
          <div className={styles.sectionHeading}>
            <h3>Personal Information</h3>
            <p>Account details returned by the authenticated profile API.</p>
          </div>
          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label htmlFor="adminFullName">Full Name</label>
              <div className={styles.inputWrapper}><UserRound size={18} /><input id="adminFullName" value={profile.fullName || ''} disabled readOnly /></div>
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="adminEmail">Email Address</label>
              <div className={styles.inputWrapper}><Mail size={18} /><input id="adminEmail" type="email" value={profile.email || ''} disabled readOnly /></div>
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="adminPhone">Phone Number</label>
              <div className={styles.inputWrapper}><Phone size={18} /><input id="adminPhone" type="tel" value={profile.phone || ''} disabled readOnly /></div>
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="adminRole">Account Role</label>
              <div className={styles.inputWrapper}><ShieldCheck size={18} /><input id="adminRole" value={profile.role || 'admin'} disabled readOnly /></div>
            </div>
          </div>
          <div className={styles.accountInfo}>
            <div><span>Account Status</span><strong className={profile.isActive ? styles.activeStatus : styles.inactiveStatus}>{profile.isActive ? 'Active' : 'Inactive'}</strong></div>
            <div><span>Account Type</span><strong>Administrator Account</strong></div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminProfile
