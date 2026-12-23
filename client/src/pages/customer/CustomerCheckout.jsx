
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  MapPin,
  Plus,
  Pencil,
  CreditCard,
  Wallet,
  Truck,
  ShieldCheck,
  ShoppingBag,
  CheckCircle,
} from 'lucide-react'

import styles from './CustomerCheckout.module.css'

const initialAddresses = [
  {
    id: 1,
    name: 'Customer Name',
    phone: '9876543210',
    address: 'House No. 12-3-45, Kukatpally',
    city: 'Hyderabad',
    state: 'Telangana',
    pincode: '500072',
    type: 'Home',
  },
  {
    id: 2,
    name: 'Customer Name',
    phone: '9876543210',
    address: 'Flat No. 204, Madhapur',
    city: 'Hyderabad',
    state: 'Telangana',
    pincode: '500081',
    type: 'Work',
  },
]

const initialProducts = [
  {
    id: 1,
    name: 'Samsung Galaxy S25',
    price: 74999,
    quantity: 1,
    image: '📱',
  },
  {
    id: 2,
    name: 'Premium Running Shoes',
    price: 2499,
    quantity: 2,
    image: '👟',
  },
]

function CustomerCheckout() {
  const navigate = useNavigate()

  const [addresses, setAddresses] = useState(initialAddresses)
  const [selectedAddress, setSelectedAddress] = useState(1)
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [showAddressForm, setShowAddressForm] = useState(false)
  const [editingAddressId, setEditingAddressId] = useState(null)

  const [addressForm, setAddressForm] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    type: 'Home',
  })

  const [error, setError] = useState('')

  const products = initialProducts

  const subtotal = products.reduce(
    (total, product) =>
      total + product.price * product.quantity,
    0
  )

  const deliveryCharge = subtotal >= 1000 ? 0 : 50
  const total = subtotal + deliveryCharge

  const selectedAddressDetails = addresses.find(
    (address) => address.id === selectedAddress
  )

  const handleAddressChange = (event) => {
    const { name, value } = event.target

    setAddressForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const openAddAddress = () => {
    setEditingAddressId(null)
    setAddressForm({
      name: '',
      phone: '',
      address: '',
      city: '',
      state: '',
      pincode: '',
      type: 'Home',
    })
    setShowAddressForm(true)
  }

  const openEditAddress = (address) => {
    setEditingAddressId(address.id)
    setAddressForm({
      name: address.name,
      phone: address.phone,
      address: address.address,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
      type: address.type,
    })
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

    if (editingAddressId) {
      setAddresses((current) =>
        current.map((address) =>
          address.id === editingAddressId
            ? { ...address, ...addressForm }
            : address
        )
      )
    } else {
      const newAddress = {
        id: Date.now(),
        ...addressForm,
      }

      setAddresses((current) => [...current, newAddress])
      setSelectedAddress(newAddress.id)
    }

    setShowAddressForm(false)
  }

  const handlePlaceOrder = () => {
    if (!selectedAddressDetails) {
      setError('Please select a delivery address.')
      return
    }

    setError('')

    navigate('/customer/order-confirmation', {
      state: {
        address: selectedAddressDetails,
        paymentMethod,
        total,
        products,
      },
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

            <div className={styles.addressGrid}>
              {addresses.map((address) => (
                <label
                  key={address.id}
                  className={
                    selectedAddress === address.id
                      ? styles.selectedAddress
                      : styles.addressCard
                  }
                >
                  <input
                    type="radio"
                    name="deliveryAddress"
                    value={address.id}
                    checked={selectedAddress === address.id}
                    onChange={() => setSelectedAddress(address.id)}
                  />

                  <div className={styles.addressContent}>
                    <div className={styles.addressTop}>
                      <strong>{address.name}</strong>
                      <span>{address.type}</span>
                    </div>

                    <p>{address.address}</p>
                    <p>
                      {address.city}, {address.state} - {address.pincode}
                    </p>
                    <p>Phone: {address.phone}</p>
                  </div>

                  <button
                    type="button"
                    className={styles.editAddress}
                    aria-label="Edit address"
                    onClick={(event) => {
                      event.preventDefault()
                      openEditAddress(address)
                    }}
                  >
                    <Pencil size={15} />
                  </button>
                </label>
              ))}
            </div>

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
                    onChange={handleAddressChange}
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
                  >
                    Cancel
                  </button>

                  <button type="submit">Save Address</button>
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
            {products.map((product) => (
              <div className={styles.summaryProduct} key={product.id}>
                <span className={styles.productEmoji}>
                  {product.image}
                </span>

                <div className={styles.summaryProductInfo}>
                  <strong>{product.name}</strong>
                  <span>Qty: {product.quantity}</span>
                </div>

                <strong>
                  ₹{(
                    product.price * product.quantity
                  ).toLocaleString('en-IN')}
                </strong>
              </div>
            ))}
          </div>

          <div className={styles.summaryDivider} />

          <div className={styles.summaryRow}>
            <span>Subtotal</span>
            <strong>₹{subtotal.toLocaleString('en-IN')}</strong>
          </div>

          <div className={styles.summaryRow}>
            <span>Delivery</span>
            <strong>
              {deliveryCharge === 0
                ? 'FREE'
                : `₹${deliveryCharge}`}
            </strong>
          </div>

          <div className={styles.summaryDivider} />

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
          >
            <CheckCircle size={18} />
            Place Order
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
