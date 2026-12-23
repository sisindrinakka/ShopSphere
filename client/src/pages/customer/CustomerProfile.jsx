
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  UserRound,
  Mail,
  Phone,
  CalendarDays,
  MapPin,
  Pencil,
  Save,
  X,
  Package,
  ShieldCheck,
} from 'lucide-react'

import styles from './CustomerProfile.module.css'

const initialProfile = {
  fullName: 'ShopSphere Customer',
  email: 'customer@example.com',
  phone: '9876543210',
  gender: 'Male',
  dateOfBirth: '2000-01-01',
}

function CustomerProfile() {
  const [profile, setProfile] = useState(initialProfile)
  const [formData, setFormData] = useState(initialProfile)
  const [isEditing, setIsEditing] = useState(false)
  const [message, setMessage] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleEdit = () => {
    setFormData(profile)
    setMessage('')
    setIsEditing(true)
  }

  const handleCancel = () => {
    setFormData(profile)
    setIsEditing(false)
    setMessage('')
  }

  const handleSave = (event) => {
    event.preventDefault()

    if (!formData.fullName.trim()) {
      setMessage('Please enter your full name.')
      return
    }

    if (!/^[6-9]\d{9}$/.test(formData.phone)) {
      setMessage('Please enter a valid 10-digit Indian phone number.')
      return
    }

    setProfile(formData)
    setIsEditing(false)
    setMessage('Profile updated successfully!')
  }

  const firstLetter = profile.fullName.charAt(0).toUpperCase()

  return (
    <div className={styles.profilePage}>
      <div className={styles.pageHeader}>
        <div>
          <h1>My Profile</h1>
          <p>Manage your personal information and account details.</p>
        </div>
      </div>

      {message && (
        <div className={styles.message}>
          {message}
        </div>
      )}

      <div className={styles.profileContainer}>
        <section className={styles.profileCard}>
          <div className={styles.profileTop}>
            <div className={styles.avatar}>
              {firstLetter}
            </div>

            <div className={styles.profileIdentity}>
              <h2>{profile.fullName}</h2>
              <p>{profile.email}</p>
              <span>
                <ShieldCheck size={14} />
                Customer Account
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
          </div>
        </section>

        <section className={styles.detailsCard}>
          <div className={styles.sectionHeader}>
            <div>
              <h2>Personal Information</h2>
              <p>View and update your personal details.</p>
            </div>

            {!isEditing && (
              <button
                type="button"
                className={styles.editButton}
                onClick={handleEdit}
              >
                <Pencil size={16} />
                Edit Profile
              </button>
            )}
          </div>

          <form onSubmit={handleSave}>
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label htmlFor="fullName">
                  <UserRound size={16} />
                  Full Name
                </label>

                <input
                  id="fullName"
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  disabled={!isEditing}
                  placeholder="Enter your full name"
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
                  name="email"
                  value={formData.email}
                  disabled
                  readOnly
                />
                <small>Email cannot be changed here.</small>
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="phone">
                  <Phone size={16} />
                  Phone Number
                </label>

                <input
                  id="phone"
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  disabled={!isEditing}
                  maxLength={10}
                  placeholder="Enter phone number"
                />
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="gender">
                  <UserRound size={16} />
                  Gender
                </label>

                <select
                  id="gender"
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  disabled={!isEditing}
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">
                    Prefer not to say
                  </option>
                </select>
              </div>

              <div className={styles.formGroup}>
                <label htmlFor="dateOfBirth">
                  <CalendarDays size={16} />
                  Date of Birth
                </label>

                <input
                  id="dateOfBirth"
                  type="date"
                  name="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={handleChange}
                  disabled={!isEditing}
                />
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

                <button
                  type="submit"
                  className={styles.saveButton}
                >
                  <Save size={17} />
                  Save Changes
                </button>
              </div>
            )}
          </form>
        </section>
      </div>

      <div className={styles.accountNote}>
        <ShieldCheck size={20} />
        <div>
          <strong>Your account information</strong>
          <p>
            Keep your contact information updated to receive important
            order and delivery notifications.
          </p>
        </div>
      </div>
    </div>
  )
}

export default CustomerProfile
