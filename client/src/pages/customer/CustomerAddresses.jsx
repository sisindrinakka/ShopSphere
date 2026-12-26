
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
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

import {
  addAddress,
  deleteAddress,
  getAddresses,
  updateAddress,
} from '../../services/addressService'
import styles from './CustomerAddresses.module.css'

const ADDRESS_QUERY_KEY = ['addresses']

const emptyAddress = {
  name: '',
  phone: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  pincode: '',
  country: 'India',
}

const getApiErrorMessage = (error, fallback) =>
  error?.response?.data?.message ||
  error?.response?.data?.errors?.[0]?.msg ||
  error?.message ||
  fallback

const getAddressTypeLabel = (addressType) => {
  if (addressType === 'office' || addressType === 'work') return 'Work'
  if (addressType === 'other') return 'Other'
  return 'Home'
}

const ensureSuccessfulResponse = (response, fallback) => {
  if (response?.success !== true) {
    throw new Error(response?.message || fallback)
  }

  return response
}

function CustomerAddresses() {
  const queryClient = useQueryClient()
  const {
    data: addressResponse,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ADDRESS_QUERY_KEY,
    queryFn: getAddresses,
  })
  const addresses = addressResponse?.data || []
  const [formData, setFormData] = useState(emptyAddress)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [message, setMessage] = useState('')
  const [formError, setFormError] = useState('')
  const [deleteError, setDeleteError] = useState('')

  const createAddressMutation = useMutation({
    mutationFn: async (addressData) =>
      ensureSuccessfulResponse(
        await addAddress(addressData),
        'Unable to add this address.',
      ),
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({ queryKey: ADDRESS_QUERY_KEY })
      setIsFormOpen(false)
      setEditingId(null)
      setFormData(emptyAddress)
      setFormError('')
      setMessage(response.message || 'Address added successfully.')
    },
    onError: (requestError) => {
      setFormError(
        getApiErrorMessage(requestError, 'Unable to add this address.'),
      )
    },
  })

  const updateAddressMutation = useMutation({
    mutationFn: async ({ addressId, addressData }) =>
      ensureSuccessfulResponse(
        await updateAddress(addressId, addressData),
        'Unable to update this address.',
      ),
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({ queryKey: ADDRESS_QUERY_KEY })
      setIsFormOpen(false)
      setEditingId(null)
      setFormData(emptyAddress)
      setFormError('')
      setMessage(response.message || 'Address updated successfully.')
    },
    onError: (requestError) => {
      setFormError(
        getApiErrorMessage(requestError, 'Unable to update this address.'),
      )
    },
  })

  const deleteAddressMutation = useMutation({
    mutationFn: async (addressId) =>
      ensureSuccessfulResponse(
        await deleteAddress(addressId),
        'Unable to delete this address.',
      ),
    onSuccess: async (response) => {
      await queryClient.invalidateQueries({ queryKey: ADDRESS_QUERY_KEY })
      setDeleteId(null)
      setDeleteError('')
      setMessage(response.message || 'Address deleted successfully.')
    },
    onError: (requestError) => {
      setDeleteError(
        getApiErrorMessage(requestError, 'Unable to delete this address.'),
      )
    },
  })

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }))
    setFormError('')
  }

  const openAddForm = () => {
    setFormData(emptyAddress)
    setEditingId(null)
    setIsFormOpen(true)
    setMessage('')
    setFormError('')
  }

  const openEditForm = (address) => {
    setFormData({
      name: address.recipient_name || '',
      phone: address.phone || '',
      addressLine1: address.address_line1 || '',
      addressLine2: address.address_line2 || '',
      city: address.city || '',
      state: address.state || '',
      pincode: String(address.postal_code || ''),
      country: address.country || 'India',
    })
    setEditingId(address.address_id)
    setIsFormOpen(true)
    setMessage('')
    setFormError('')
  }

  const closeForm = () => {
    setIsFormOpen(false)
    setEditingId(null)
    setFormData(emptyAddress)
    setFormError('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!/^[6-9]\d{9}$/.test(formData.phone.trim())) {
      setFormError('Please enter a valid 10-digit phone number.')
      return
    }

    if (!/^\d{6}$/.test(formData.pincode.trim())) {
      setFormError('Please enter a valid 6-digit PIN code.')
      return
    }

    setFormError('')
    setMessage('')
    const addressData = {
      recipientName: formData.name.trim(),
      phone: formData.phone.trim(),
      addressLine1: formData.addressLine1.trim(),
      addressLine2: formData.addressLine2.trim(),
      city: formData.city.trim(),
      state: formData.state.trim(),
      postalCode: formData.pincode.trim(),
      country: formData.country,
    }

    if (editingId !== null) {
      updateAddressMutation.mutate({ addressId: editingId, addressData })
    } else {
      createAddressMutation.mutate(addressData)
    }
  }

  const isSavingAddress =
    createAddressMutation.isPending || updateAddressMutation.isPending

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
        <div
          className={styles.message}
          role="status"
          aria-live="polite"
        >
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

      {isLoading ? (
        <div className={styles.addressState} aria-live="polite">
          Loading your saved addresses...
        </div>
      ) : isError ? (
        <div
          className={`${styles.addressState} ${styles.loadError}`}
          role="alert"
        >
          <p>
            {getApiErrorMessage(error, 'Unable to load your addresses.')}
          </p>
          <button
            type="button"
            className={styles.retryButton}
            onClick={() => refetch()}
          >
            Try again
          </button>
        </div>
      ) : addresses.length === 0 ? (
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
            <article
              className={styles.addressCard}
              key={address.address_id}
            >
              <div className={styles.cardHeader}>
                <div className={styles.addressType}>
                  {getAddressTypeLabel(address.address_type) === 'Home' ? (
                    <Home size={19} />
                  ) : (
                    <Briefcase size={19} />
                  )}
                  <strong>{getAddressTypeLabel(address.address_type)}</strong>
                </div>

                {address.is_default && (
                  <span className={styles.defaultBadge}>
                    <Star size={13} />
                    Default
                  </span>
                )}
              </div>

              <div className={styles.addressDetails}>
                <h3>{address.recipient_name}</h3>
                <p>{address.address_line1}</p>
                {address.address_line2 && <p>{address.address_line2}</p>}
                <p>
                  {address.city}, {address.state} - {address.postal_code}
                </p>
                {address.country && <p>{address.country}</p>}
                <p>Phone: {address.phone}</p>
              </div>

              <div className={styles.cardActions}>
                <button
                  type="button"
                  disabled={deleteAddressMutation.isPending}
                  onClick={() => openEditForm(address)}
                >
                  <Pencil size={15} />
                  Edit
                </button>

                <button
                  type="button"
                  className={styles.deleteAction}
                  disabled={deleteAddressMutation.isPending}
                  onClick={() => {
                    setDeleteId(address.address_id)
                    setDeleteError('')
                  }}
                >
                  <Trash2 size={15} />
                  Delete
                </button>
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
                {editingId !== null ? 'Edit Address' : 'Add New Address'}
              </h2>

              <button
                type="button"
                onClick={closeForm}
                aria-label="Close form"
                disabled={isSavingAddress}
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
                  <label htmlFor="street">Street Address</label>
                  <input
                    id="street"
                    name="addressLine1"
                    value={formData.addressLine1}
                    onChange={handleChange}
                    placeholder="House number, street"
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="addressLine2">Address Line 2 (Optional)</label>
                  <input
                    id="addressLine2"
                    name="addressLine2"
                    value={formData.addressLine2}
                    onChange={handleChange}
                    placeholder="Apartment, landmark"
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

              {formError && (
                <div className={styles.formError} role="alert">
                  {formError}
                </div>
              )}

              <div className={styles.modalActions}>
                <button
                  type="button"
                  className={styles.cancelButton}
                  onClick={closeForm}
                  disabled={isSavingAddress}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className={styles.saveButton}
                  disabled={isSavingAddress}
                >
                  <Save size={16} />
                  {isSavingAddress
                    ? 'Saving...'
                    : editingId !== null
                      ? 'Update Address'
                      : 'Save Address'}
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

            {deleteError && (
              <div className={styles.formError} role="alert">
                {deleteError}
              </div>
            )}

            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.cancelButton}
                disabled={deleteAddressMutation.isPending}
                onClick={() => {
                  setDeleteId(null)
                  setDeleteError('')
                }}
              >
                Keep Address
              </button>

              <button
                type="button"
                className={styles.deleteButton}
                disabled={deleteAddressMutation.isPending}
                onClick={() => deleteAddressMutation.mutate(deleteId)}
              >
                {deleteAddressMutation.isPending ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CustomerAddresses
