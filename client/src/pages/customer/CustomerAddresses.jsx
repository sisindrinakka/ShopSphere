
import { useState } from 'react'
import {
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Home,
  Briefcase,
  Star,
  X,
  Save,
} from 'lucide-react'

import styles from './CustomerAddresses.module.css'

const initialAddresses = [
  {
    id: 1,
    name: 'Customer Name',
    phone: '9876543210',
    type: 'Home',
    street: '123, Main Road',
    city: 'Hyderabad',
    state: 'Telangana',
    pincode: '500001',
    isDefault: true,
  },
  {
    id: 2,
    name: 'Customer Name',
    phone: '9876543210',
    type: 'Work',
    street: 'Tech Park, Hitech City',
    city: 'Hyderabad',
    state: 'Telangana',
    pincode: '500081',
    isDefault: false,
  },
]

const emptyAddress = {
  name: '',
  phone: '',
  type: 'Home',
  street: '',
  city: '',
  state: '',
  pincode: '',
  isDefault: false,
}

function CustomerAddresses() {
  const [addresses, setAddresses] = useState(initialAddresses)
  const [formData, setFormData] = useState(emptyAddress)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [message, setMessage] = useState('')

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const openAddForm = () => {
    setFormData(emptyAddress)
    setEditingId(null)
    setIsFormOpen(true)
    setMessage('')
  }

  const openEditForm = (address) => {
    setFormData({ ...address })
    setEditingId(address.id)
    setIsFormOpen(true)
    setMessage('')
  }

  const closeForm = () => {
    setIsFormOpen(false)
    setEditingId(null)
    setFormData(emptyAddress)
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!/^[6-9]\d{9}$/.test(formData.phone)) {
      setMessage('Please enter a valid 10-digit phone number.')
      return
    }

    if (!/^\d{6}$/.test(formData.pincode)) {
      setMessage('Please enter a valid 6-digit PIN code.')
      return
    }

    if (editingId) {
      setAddresses((previous) =>
        previous.map((address) =>
          address.id === editingId
            ? { ...formData, id: editingId }
            : address,
        ),
      )
      setMessage('Address updated successfully!')
    } else {
      const newAddress = {
        ...formData,
        id: Date.now(),
      }

      setAddresses((previous) => [...previous, newAddress])
      setMessage('Address added successfully!')
    }

    if (formData.isDefault) {
      setAddresses((previous) =>
        previous.map((address) => ({
          ...address,
          isDefault:
            address.id === (editingId || addresses.length + 1) ||
            address.id === Date.now(),
        })),
      )
    }

    setIsFormOpen(false)
    setEditingId(null)
    setFormData(emptyAddress)
  }

  const handleDelete = () => {
    const updatedAddresses = addresses.filter(
      (address) => address.id !== deleteId,
    )

    if (
      addresses.find((address) => address.id === deleteId)?.isDefault &&
      updatedAddresses.length > 0
    ) {
      updatedAddresses[0].isDefault = true
    }

    setAddresses(updatedAddresses)
    setDeleteId(null)
    setMessage('Address deleted successfully!')
  }

  const setDefaultAddress = (id) => {
    setAddresses((previous) =>
      previous.map((address) => ({
        ...address,
        isDefault: address.id === id,
      })),
    )
    setMessage('Default address updated successfully!')
  }

  return (
    <div className={styles.addressPage}>
      <div className={styles.pageHeader}>
        <div>
          <h1>Manage Addresses</h1>
          <p>Save and manage your delivery addresses.</p>
        </div>

        <button
          type="button"
          className={styles.addButton}
          onClick={openAddForm}
        >
          <Plus size={18} />
          Add New Address
        </button>
      </div>

      {message && (
        <div className={styles.message}>
          {message}
          <button
            type="button"
            onClick={() => setMessage('')}
            aria-label="Close message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {addresses.length === 0 ? (
        <div className={styles.emptyState}>
          <MapPin size={55} />
          <h2>No Saved Addresses</h2>
          <p>Add an address to make your checkout easier.</p>

          <button
            type="button"
            className={styles.addButton}
            onClick={openAddForm}
          >
            <Plus size={18} />
            Add Your First Address
          </button>
        </div>
      ) : (
        <div className={styles.addressGrid}>
          {addresses.map((address) => (
            <article className={styles.addressCard} key={address.id}>
              <div className={styles.cardHeader}>
                <div className={styles.addressType}>
                  {address.type === 'Home' ? (
                    <Home size={19} />
                  ) : (
                    <Briefcase size={19} />
                  )}
                  <strong>{address.type}</strong>
                </div>

                {address.isDefault && (
                  <span className={styles.defaultBadge}>
                    <Star size={13} />
                    Default
                  </span>
                )}
              </div>

              <div className={styles.addressDetails}>
                <h3>{address.name}</h3>
                <p>{address.street}</p>
                <p>
                  {address.city}, {address.state}
                </p>
                <p>PIN: {address.pincode}</p>
                <p>Phone: {address.phone}</p>
              </div>

              <div className={styles.cardActions}>
                <button
                  type="button"
                  onClick={() => openEditForm(address)}
                >
                  <Pencil size={15} />
                  Edit
                </button>

                <button
                  type="button"
                  className={styles.deleteAction}
                  onClick={() => setDeleteId(address.id)}
                >
                  <Trash2 size={15} />
                  Delete
                </button>

                {!address.isDefault && (
                  <button
                    type="button"
                    className={styles.defaultAction}
                    onClick={() => setDefaultAddress(address.id)}
                  >
                    Set Default
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {isFormOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.formModal}>
            <div className={styles.modalHeader}>
              <h2>
                {editingId ? 'Edit Address' : 'Add New Address'}
              </h2>

              <button
                type="button"
                onClick={closeForm}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label htmlFor="name">Full Name</label>
                  <input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter full name"
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="phone">Phone Number</label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    maxLength={10}
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="10-digit phone number"
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="type">Address Type</label>
                  <select
                    id="type"
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                  >
                    <option value="Home">Home</option>
                    <option value="Work">Work</option>
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="street">Street Address</label>
                  <input
                    id="street"
                    name="street"
                    value={formData.street}
                    onChange={handleChange}
                    placeholder="House number, street"
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="city">City</label>
                  <input
                    id="city"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="Enter city"
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="state">State</label>
                  <input
                    id="state"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    placeholder="Enter state"
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="pincode">PIN Code</label>
                  <input
                    id="pincode"
                    name="pincode"
                    type="text"
                    maxLength={6}
                    value={formData.pincode}
                    onChange={handleChange}
                    placeholder="6-digit PIN code"
                    required
                  />
                </div>
              </div>

              <label className={styles.defaultCheckbox}>
                <input
                  type="checkbox"
                  name="isDefault"
                  checked={formData.isDefault}
                  onChange={handleChange}
                />
                Set as default delivery address
              </label>

              <div className={styles.modalActions}>
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button type="submit" className={styles.saveButton}>
                  <Save size={16} />
                  {editingId ? 'Update Address' : 'Save Address'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteId !== null && (
        <div className={styles.modalOverlay}>
          <div className={styles.confirmModal}>
            <Trash2 size={35} />
            <h2>Delete Address?</h2>
            <p>Are you sure you want to delete this saved address?</p>

            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={() => setDeleteId(null)}
              >
                Keep Address
              </button>

              <button
                type="button"
                className={styles.deleteButton}
                onClick={handleDelete}
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CustomerAddresses
