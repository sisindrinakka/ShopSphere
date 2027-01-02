
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  MapPin,
  Plus,
  Pencil,
  Trash2,
  CreditCard,
  Wallet,
  Truck,
  ShieldCheck,
  CheckCircle,
  ShoppingBag,
} from 'lucide-react'

import {
  addAddress,
  deleteAddress,
  getAddresses,
  updateAddress,
} from '../../services/addressService'
import { getCart } from '../../services/cartService'
import { placeOrder } from '../../services/orderService'

import styles from './CustomerCheckout.module.css'

const ADDRESS_QUERY_KEY = ['addresses']
const CART_QUERY_KEY = ['cart']
const ORDERS_QUERY_KEY = ['orders']

const emptyAddressForm = {
  name: '',
  phone: '',
  address: '',
  addressLine2: '',
  city: '',
  state: '',
  pincode: '',
  country: 'India',
  type: 'Home',
}

const getApiErrorMessage = (requestError, fallback) =>
  requestError.response?.data?.message ||
  requestError.response?.data?.errors?.[0]?.msg ||
  fallback

const getAddressTypeLabel = (addressType) => {
  if (addressType === 'office') return 'Work'
  if (addressType === 'other') return 'Other'
  return 'Home'
}

function CustomerCheckout() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const {
    data: addressResponse,
    isLoading: isLoadingAddresses,
    isError: hasAddressLoadError,
    error: addressLoadError,
    refetch: refetchAddresses,
  } = useQuery({
    queryKey: ADDRESS_QUERY_KEY,
    queryFn: getAddresses,
  })

  const {
    data: cartResponse,
    isLoading: isLoadingCart,
    isError: hasCartLoadError,
    error: cartLoadError,
    refetch: refetchCart,
  } = useQuery({
    queryKey: CART_QUERY_KEY,
    queryFn: getCart,
  })

  const addresses = addressResponse?.data || []
  const cart = cartResponse?.cart?.items || []
  const [selectedAddressId, setSelectedAddressId] = useState(null)
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [showAddressForm, setShowAddressForm] = useState(false)
  const [editingAddressId, setEditingAddressId] = useState(null)
  const [addressForm, setAddressForm] = useState(emptyAddressForm)
  const [error, setError] = useState('')

  const createAddressMutation = useMutation({
    mutationFn: addAddress,
    onSuccess: async (response) => {
      setSelectedAddressId(response.data.addressId)
      setShowAddressForm(false)
      setError('')
      await queryClient.invalidateQueries({ queryKey: ADDRESS_QUERY_KEY })
    },
    onError: (requestError) => {
      setError(
        getApiErrorMessage(requestError, 'Unable to save this address.'),
      )
    },
  })

  const updateAddressMutation = useMutation({
    mutationFn: ({ addressId, addressData }) =>
      updateAddress(addressId, addressData),
    onSuccess: async () => {
      setShowAddressForm(false)
      setError('')
      await queryClient.invalidateQueries({ queryKey: ADDRESS_QUERY_KEY })
    },
    onError: (requestError) => {
      setError(
        getApiErrorMessage(requestError, 'Unable to update this address.'),
      )
    },
  })

  const deleteAddressMutation = useMutation({
    mutationFn: deleteAddress,
    onSuccess: async (_response, deletedAddressId) => {
      const cachedAddresses =
        queryClient.getQueryData(ADDRESS_QUERY_KEY)?.data || []
      const remainingAddresses = cachedAddresses.filter(
        (address) => String(address.address_id) !== String(deletedAddressId),
      )
      const nextAddress =
        remainingAddresses.find((address) => address.is_default) ||
        remainingAddresses[0]

      setSelectedAddressId(nextAddress?.address_id ?? null)
      setError('')
      await queryClient.invalidateQueries({ queryKey: ADDRESS_QUERY_KEY })
    },
    onError: (requestError) => {
      setError(
        getApiErrorMessage(requestError, 'Unable to delete this address.'),
      )
    },
  })

  const subtotal = Number(cart.reduce(
    (total, product) =>
      total + Number(product.price) * Number(product.quantity),
    0,
  ).toFixed(2))
  const total = subtotal

  const selectedAddressDetails =
    addresses.find(
      (address) =>
        String(address.address_id) === String(selectedAddressId),
    ) ||
    addresses.find((address) => address.is_default) ||
    addresses[0]

  const isSavingAddress =
    createAddressMutation.isPending || updateAddressMutation.isPending

  const placeOrderMutation = useMutation({
    mutationFn: ({ addressId, paymentMethod }) =>
      placeOrder(addressId, paymentMethod),
    onSuccess: async (orderResponse, orderDetails) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEY }),
      ])

      navigate('/customer/order-confirmation', {
        state: {
          orderId: orderResponse.data.orderId,
          totalAmount: orderResponse.data.totalAmount,
          address: {
            fullName: orderDetails.address.recipient_name,
            phone: orderDetails.address.phone,
            address: [
              orderDetails.address.address_line1,
              orderDetails.address.address_line2,
            ]
              .filter(Boolean)
              .join(', '),
            city: orderDetails.address.city,
            state: orderDetails.address.state,
            pincode: orderDetails.address.postal_code,
            country: orderDetails.address.country,
          },
          products: orderDetails.cartItems.map((product) => ({
            id: product.product_id,
            name: product.product_name,
            price: Number(product.price),
            quantity: Number(product.quantity),
            image_url: product.image_url,
          })),
        },
      })
    },
    onError: (requestError) => {
      setError(
        getApiErrorMessage(
          requestError,
          'Unable to place your order. Please try again.',
        ),
      )
    },
  })

  const handleAddressChange = (event) => {
    const { name, value } = event.target

    setAddressForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const openAddAddress = () => {
    setEditingAddressId(null)
    setAddressForm(emptyAddressForm)
    setError('')
    setShowAddressForm(true)
  }

  const openEditAddress = (address) => {
    setEditingAddressId(address.address_id)
    setAddressForm({
      name: address.recipient_name,
      phone: address.phone,
      address: address.address_line1,
      addressLine2: address.address_line2 || '',
      city: address.city,
      state: address.state,
      pincode: String(address.postal_code),
      country: address.country || 'India',
      type: getAddressTypeLabel(address.address_type),
    })
    setError('')
    setShowAddressForm(true)
  }

  const saveAddress = (event) => {
    event.preventDefault()

    if (!/^[6-9]\d{9}$/.test(addressForm.phone)) {
      setError('Enter a valid 10-digit Indian mobile number.')
      return
    }

    if (!/^\d{6}$/.test(addressForm.pincode)) {
      setError('Enter a valid 6-digit PIN code.')
      return
    }

    setError('')

    const addressData = {
      recipientName: addressForm.name,
      phone: addressForm.phone,
      addressLine1: addressForm.address,
      addressLine2: addressForm.addressLine2,
      city: addressForm.city,
      state: addressForm.state,
      postalCode: addressForm.pincode,
      country: addressForm.country,
    }

    if (editingAddressId) {
      updateAddressMutation.mutate({
        addressId: editingAddressId,
        addressData,
      })
    } else {
      createAddressMutation.mutate(addressData)
    }
  }

  const handleDeleteAddress = (address) => {
    const confirmed = window.confirm('Delete this saved delivery address?')

    if (confirmed) {
      deleteAddressMutation.mutate(address.address_id)
    }
  }

  const handlePlaceOrder = () => {
    if (!selectedAddressDetails) {
      setError('Please select a delivery address.')
      return
    }

    if (
      isLoadingCart ||
      hasCartLoadError ||
      cart.length === 0 ||
      placeOrderMutation.isPending
    ) {
      return
    }

    setError('')
    placeOrderMutation.mutate({
      addressId: selectedAddressDetails.address_id,
      address: selectedAddressDetails,
      cartItems: cart,
      paymentMethod,
    })
  }

  return (
    <section className={styles.checkoutPage}>
      <div className={styles.pageHeader}>
        <span className={styles.eyebrow}>FINAL STEP</span>
        <h1>Checkout</h1>
        <p>Complete your delivery and payment details.</p>
      </div>

      <div className={styles.checkoutLayout}>
        <div className={styles.checkoutMain}>
          <section className={styles.sectionCard}>
            <div className={styles.sectionHeader}>
              <div className={styles.sectionTitle}>
                <MapPin size={20} />
                <h2>Delivery Address</h2>
              </div>

              <button
                type="button"
                className={styles.addAddressButton}
                onClick={openAddAddress}
              >
                <Plus size={16} />
                Add New Address
              </button>
            </div>

            {isLoadingAddresses ? (
              <p className={styles.addressState}>Loading your addresses...</p>
            ) : hasAddressLoadError ? (
              <div className={`${styles.addressState} ${styles.addressStateError}`}>
                <p>
                  {getApiErrorMessage(
                    addressLoadError,
                    'Unable to load your addresses.',
                  )}
                </p>
                <button
                  type="button"
                  className={styles.addAddressButton}
                  onClick={() => refetchAddresses()}
                >
                  Try Again
                </button>
              </div>
            ) : addresses.length === 0 ? (
              <p className={styles.addressState}>
                No saved delivery addresses. Add an address to continue.
              </p>
            ) : (
              <div className={styles.addressGrid}>
                {addresses.map((address) => (
                  <label
                    key={address.address_id}
                    className={
                      String(selectedAddressDetails?.address_id) ===
                      String(address.address_id)
                        ? styles.selectedAddress
                        : styles.addressCard
                    }
                  >
                    <input
                      type="radio"
                      name="deliveryAddress"
                      value={address.address_id}
                      checked={
                        String(selectedAddressDetails?.address_id) ===
                        String(address.address_id)
                      }
                      onChange={() =>
                        setSelectedAddressId(address.address_id)
                      }
                    />

                    <div className={styles.addressContent}>
                      <div className={styles.addressTop}>
                        <strong>{address.recipient_name}</strong>
                        <span>
                          {getAddressTypeLabel(address.address_type)}
                        </span>
                      </div>

                      <p>{address.address_line1}</p>
                      {address.address_line2 && <p>{address.address_line2}</p>}
                      <p>
                        {address.city}, {address.state} - {address.postal_code}
                      </p>
                      <p>Phone: {address.phone}</p>
                    </div>

                    <button
                      type="button"
                      className={styles.editAddress}
                      aria-label={`Edit address for ${address.recipient_name}`}
                      onClick={(event) => {
                        event.preventDefault()
                        openEditAddress(address)
                      }}
                    >
                      <Pencil size={15} />
                    </button>

                    <button
                      type="button"
                      className={styles.deleteAddress}
                      aria-label={`Delete address for ${address.recipient_name}`}
                      disabled={deleteAddressMutation.isPending}
                      onClick={(event) => {
                        event.preventDefault()
                        handleDeleteAddress(address)
                      }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </label>
                ))}
              </div>
            )}

            {showAddressForm && (
              <form
                className={styles.addressForm}
                onSubmit={saveAddress}
              >
                <h3>
                  {editingAddressId
                    ? 'Edit Delivery Address'
                    : 'Add New Address'}
                </h3>

                <div className={styles.formGrid}>
                  <input
                    name="name"
                    placeholder="Full Name"
                    value={addressForm.name}
                    onChange={handleAddressChange}
                    required
                  />

                  <input
                    name="phone"
                    placeholder="Mobile Number"
                    value={addressForm.phone}
                    onChange={handleAddressChange}
                    maxLength={10}
                    required
                  />

                  <input
                    name="address"
                    placeholder="House No. / Street / Area"
                    value={addressForm.address}
                    onChange={handleAddressChange}
                    required
                  />

                  <input
                    name="city"
                    placeholder="City"
                    value={addressForm.city}
                    onChange={handleAddressChange}
                    required
                  />

                  <input
                    name="state"
                    placeholder="State"
                    value={addressForm.state}
                    onChange={handleAddressChange}
                    required
                  />

                  <input
                    name="pincode"
                    placeholder="PIN Code"
                    value={addressForm.pincode}
                    onChange={handleAddressChange}
                    maxLength={6}
                    required
                  />

                  <select
                    name="type"
                    value={addressForm.type}
                    disabled
                    aria-label="Address type"
                  >
                    <option value="Home">Home</option>
                    <option value="Work">Work</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                {error && (
                  <p className={styles.errorMessage}>{error}</p>
                )}

                <div className={styles.formActions}>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddressForm(false)
                      setError('')
                    }}
                    disabled={isSavingAddress}
                  >
                    Cancel
                  </button>

                  <button type="submit" disabled={isSavingAddress}>
                    {isSavingAddress ? 'Saving...' : 'Save Address'}
                  </button>
                </div>
              </form>
            )}
          </section>

          <section className={styles.sectionCard}>
            <div className={styles.sectionTitle}>
              <CreditCard size={20} />
              <h2>Payment Method</h2>
            </div>

            <div className={styles.paymentOptions}>
              <label
                className={
                  paymentMethod === 'cod'
                    ? styles.selectedPayment
                    : styles.paymentCard
                }
              >
                <input
                  type="radio"
                  name="payment"
                  value="cod"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                />

                <Truck size={22} />
                <div>
                  <strong>Cash on Delivery</strong>
                  <p>Pay when your order arrives.</p>
                </div>
              </label>

              <label
                className={
                  paymentMethod === 'online'
                    ? styles.selectedPayment
                    : styles.paymentCard
                }
              >
                <input
                  type="radio"
                  name="payment"
                  value="online"
                  checked={paymentMethod === 'online'}
                  onChange={() => setPaymentMethod('online')}
                />

                <Wallet size={22} />
                <div>
                  <strong>Demo Online Payment</strong>
                  <p>Simulated payment. No real money charged.</p>
                </div>
              </label>
            </div>
          </section>
        </div>

        <aside className={styles.orderSummary}>
          <h2>Order Summary</h2>

          <div className={styles.summaryProducts}>
            {isLoadingCart ? (
              <p className={styles.cartState}>Loading your cart...</p>
            ) : hasCartLoadError ? (
              <div className={`${styles.cartState} ${styles.cartStateError}`}>
                <p>
                  {getApiErrorMessage(
                    cartLoadError,
                    'Unable to load your cart.',
                  )}
                </p>
                <button
                  type="button"
                  className={styles.cartRetryButton}
                  onClick={() => refetchCart()}
                >
                  Try Again
                </button>
              </div>
            ) : cart.length === 0 ? (
              <p className={styles.cartState}>Your cart is empty.</p>
            ) : (
              cart.map((product) => {
                const quantity = Number(product.quantity)
                const price = Number(product.price)
                const itemSubtotal = Number((price * quantity).toFixed(2))

                return (
                  <div
                    className={styles.summaryProduct}
                    key={product.cart_item_id}
                  >
                    <span className={styles.productEmoji}>
                      {product.image_url ? (
                        <img
                          className={styles.productThumbnail}
                          src={product.image_url}
                          alt={product.product_name}
                        />
                      ) : (
                        <ShoppingBag size={22} />
                      )}
                    </span>

                    <div className={styles.summaryProductInfo}>
                      <strong>{product.product_name}</strong>
                      <span>
                        ₹{price.toLocaleString('en-IN')} × {quantity}
                      </span>
                    </div>

                    <strong>
                      ₹{itemSubtotal.toLocaleString('en-IN')}
                    </strong>
                  </div>
                )
              })
            )}
          </div>

          <div className={styles.summaryDivider} />

          <div className={styles.summaryRow}>
            <span>Subtotal</span>
            <strong>₹{subtotal.toLocaleString('en-IN')}</strong>
          </div>

          <div className={styles.totalRow}>
            <span>Total Amount</span>
            <strong>₹{total.toLocaleString('en-IN')}</strong>
          </div>

          {error && !showAddressForm && (
            <p className={styles.errorMessage}>{error}</p>
          )}

          <button
            type="button"
            className={styles.placeOrderButton}
            onClick={handlePlaceOrder}
            disabled={
              isLoadingCart ||
              hasCartLoadError ||
              cart.length === 0 ||
              !selectedAddressDetails ||
              placeOrderMutation.isPending
            }
          >
            {placeOrderMutation.isPending ? (
              'Placing Order...'
            ) : (
              <>
                <CheckCircle size={18} />
                Place Order
              </>
            )}
          </button>

          <div className={styles.secureNote}>
            <ShieldCheck size={17} />
            Your order information is protected.
          </div>
        </aside>
      </div>
    </section>
  )
}

export default CustomerCheckout
