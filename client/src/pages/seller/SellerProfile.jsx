
import { useState } from 'react'
import { UserRound, Store, Save, Camera } from 'lucide-react'
import styles from './SellerProfile.module.css'

function SellerProfile() {
  const [profile, setProfile] = useState({
    fullName: 'Rahul Sharma',
    email: 'rahul@example.com',
    phone: '9876543210',
    businessName: 'Rahul Electronics',
    businessType: 'Electronics',
    businessAddress: 'Hyderabad, Telangana',
    description: 'Selling quality electronic products at affordable prices.',
  })

  const [successMessage, setSuccessMessage] = useState('')

  const handleChange = event => {
    const { name, value } = event.target

    setProfile(prev => ({
      ...prev,
      [name]: value,
    }))

    setSuccessMessage('')
  }

  const handleSubmit = event => {
    event.preventDefault()
    console.log('Updated seller profile:', profile)
    setSuccessMessage('Profile updated successfully!')
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1>My Profile</h1>
        <p>Manage your personal and business information.</p>
      </div>

      <div className={styles.profileCard}>
        <div className={styles.avatarSection}>
          <div className={styles.avatar}>
            <UserRound size={38} />
            <button
              type="button"
              className={styles.cameraButton}
              aria-label="Change profile picture"
              title="Change profile picture"
            >
              <Camera size={15} />
            </button>
          </div>

          <div>
            <h2>{profile.fullName}</h2>
            <p>Seller Account</p>
            <span className={styles.approvedBadge}>Approved Seller</span>
          </div>
        </div>
      </div>

      <form className={styles.form} onSubmit={handleSubmit}>
        {successMessage && (
          <div className={styles.successMessage}>
            {successMessage}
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
                value={profile.fullName}
                onChange={handleChange}
                required
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                name="email"
                type="email"
                value={profile.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={profile.phone}
                onChange={handleChange}
                required
              />
            </div>
          </div>
        </section>

        <section className={styles.formSection}>
          <div className={styles.sectionTitle}>
            <Store size={20} />
            <h2>Business Information</h2>
          </div>

          <div className={styles.formGrid}>
            <div className={styles.field}>
              <label htmlFor="businessName">Business Name</label>
              <input
                id="businessName"
                name="businessName"
                value={profile.businessName}
                onChange={handleChange}
                required
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="businessType">Business Category</label>
              <select
                id="businessType"
                name="businessType"
                value={profile.businessType}
                onChange={handleChange}
              >
                <option value="Electronics">Electronics</option>
                <option value="Fashion">Fashion</option>
                <option value="Home & Kitchen">Home & Kitchen</option>
                <option value="Books">Books</option>
                <option value="Sports">Sports</option>
              </select>
            </div>

            <div className={`${styles.field} ${styles.fullWidth}`}>
              <label htmlFor="businessAddress">Business Address</label>
              <textarea
                id="businessAddress"
                name="businessAddress"
                rows="3"
                value={profile.businessAddress}
                onChange={handleChange}
                required
              />
            </div>

            <div className={`${styles.field} ${styles.fullWidth}`}>
              <label htmlFor="description">Business Description</label>
              <textarea
                id="description"
                name="description"
                rows="4"
                value={profile.description}
                onChange={handleChange}
              />
            </div>
          </div>
        </section>

        <div className={styles.formActions}>
          <button type="submit" className={styles.saveButton}>
            <Save size={18} />
            Save Profile
          </button>
        </div>
      </form>
    </div>
  )
}

export default SellerProfile
