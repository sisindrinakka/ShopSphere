
import {
  addAddress,
  getAddresses,
  updateAddress,
  deleteAddress
} from '../models/addressModel.js'

// Add new address
export const createAddress = async (req, res) => {
  try {
    const userId = req.user.userId

    const {
      recipientName,
      phone,
      addressLine1,
      addressLine2,
      city,
      state,
      postalCode,
      country
    } = req.body

    if (
      !recipientName ||
      !phone ||
      !addressLine1 ||
      !city ||
      !state ||
      !postalCode
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required address fields'
      })
    }

    const addressData = {
      recipient_name: recipientName,
      phone,
      address_line1: addressLine1,
      address_line2: addressLine2 || null,
      city,
      state,
      postal_code: postalCode,
      country: country || 'India'
    }

    const addressId = await addAddress(userId, addressData)

    return res.status(201).json({
      success: true,
      message: 'Address added successfully',
      data: { addressId }
    })
  } catch (error) {
    console.error('Add Address Error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to add address'
    })
  }
}

// Get customer's addresses
export const getMyAddresses = async (req, res) => {
  try {
    const userId = req.user.userId
    const addresses = await getAddresses(userId)

    return res.status(200).json({
      success: true,
      count: addresses.length,
      data: addresses
    })
  } catch (error) {
    console.error('Get Addresses Error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch addresses'
    })
  }
}

// Update customer's address
export const editAddress = async (req, res) => {
  try {
    const userId = req.user.userId
    const addressId = Number(req.params.id)

    if (!Number.isInteger(addressId) || addressId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid address ID'
      })
    }

    const {
      recipientName,
      phone,
      addressLine1,
      addressLine2,
      city,
      state,
      postalCode,
      country
    } = req.body

    if (
      !recipientName ||
      !phone ||
      !addressLine1 ||
      !city ||
      !state ||
      !postalCode
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required address fields'
      })
    }

    const addressData = {
      recipient_name: recipientName,
      phone,
      address_line1: addressLine1,
      address_line2: addressLine2 || null,
      city,
      state,
      postal_code: postalCode,
      country: country || 'India'
    }

    const updated = await updateAddress(
      userId,
      addressId,
      addressData
    )

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Address not found'
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Address updated successfully'
    })
  } catch (error) {
    console.error('Update Address Error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to update address'
    })
  }
}

// Delete customer's address
export const removeAddress = async (req, res) => {
  try {
    const userId = req.user.userId
    const addressId = Number(req.params.id)

    if (!Number.isInteger(addressId) || addressId <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid address ID'
      })
    }

    const deleted = await deleteAddress(userId, addressId)

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Address not found'
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Address deleted successfully'
    })
  } catch (error) {
    console.error('Delete Address Error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to delete address'
    })
  }
}
