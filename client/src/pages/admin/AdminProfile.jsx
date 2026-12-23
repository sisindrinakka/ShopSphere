
import { useState } from 'react'
import { UserRound, Mail, Phone, ShieldCheck, Edit3, Save, X } from 'lucide-react'
import styles from './AdminProfile.module.css'

function AdminProfile() {
  const [profile, setProfile] = useState({
    fullName: 'ShopSphere Admin',
    email: 'admin@shopsphere.com',
    phone: '9876543210',
  })

  const [formData, setFormData] = useState(profile)
  const [isEditing, setIsEditing] = useState(false)
  const [message, setMessage] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((previous) => ({ ...previous, [name]: value }))
  }

  const handleSave = (event) => {
    event.preventDefault()
    setProfile(formData)
    setIsEditing(false)
    setMessage('Profile updated successfully.')
  }

  const handleCancel = () => {
    setFormData(profile)
    setIsEditing(false)
    setMessage('')
  }

  return (
    <div className={styles.profilePage}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Admin Profile</h1>
          <p>View and manage your administrator account details.</p>
        </div>

        {!isEditing && (
          <button
            className={styles.editButton}
            onClick={() => {
              setFormData(profile)
              setIsEditing(true)
              setMessage('')
            }}
          >
            <Edit3 size={17} />
            Edit Profile
          </button>
        )}
      </div>

      {message && <div className={styles.successMessage}>{message}</div>}

      <div className={styles.profileCard}>
        <div className={styles.profileBanner}>
          <div className={styles.avatar}>
            <UserRound size={48} />
          </div>

          <div className={styles.profileHeading}>
            <h2>{profile.fullName}</h2>
            <span>
              <ShieldCheck size={15} />
              Administrator
            </span>
          </div>
        </div>

        <form onSubmit={handleSave} className={styles.profileForm}>
          <div className={styles.sectionHeading}>
            <h3>Personal Information</h3>
            <p>Your account information and contact details.</p>
          </div>

          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label htmlFor="fullName">Full Name</label>
              <div className={styles.inputWrapper}>
                <UserRound size={18} />
                <input
                  id="fullName"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  disabled={!isEditing}
                  required
                />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="email">Email Address</label>
              <div className={styles.inputWrapper}>
                <Mail size={18} />
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={!isEditing}
                  required
                />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="phone">Phone Number</label>
              <div className={styles.inputWrapper}>
                <Phone size={18} />
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  disabled={!isEditing}
                  required
                />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label>Account Role</label>
              <div className={styles.inputWrapper}>
                <ShieldCheck size={18} />
                <input value="Administrator" disabled />
              </div>
            </div>
          </div>

          <div className={styles.accountInfo}>
            <div>
              <span>Account Status</span>
              <strong className={styles.activeStatus}>Active</strong>
            </div>
            <div>
              <span>Account Type</span>
              <strong>Admin Account</strong>
            </div>
          </div>

          {isEditing && (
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
                Save Changes
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  )
}

export default AdminProfile
