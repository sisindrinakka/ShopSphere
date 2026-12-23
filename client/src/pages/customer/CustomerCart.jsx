
import { Link, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShoppingBag,
  Tag,
  Truck,
  ShieldCheck,
} from 'lucide-react'

import {
  getCart,
  updateCartItem,
  removeCartItem,
} from '../../services/cartService'

import styles from './CustomerCart.module.css'

function CustomerCart() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const {
    data: cartData,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['cart'],
    queryFn: getCart,
  })

  const cart = cartData?.cart?.items || []

  const updateMutation = useMutation({
    mutationFn: ({ cartItemId, quantity }) =>
      updateCartItem(cartItemId, quantity),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
    onError: (error) => {
      alert(
        error.response?.data?.message ||
          'Unable to update cart quantity.',
      )
    },
  })

  const removeMutation = useMutation({
    mutationFn: removeCartItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
    onError: (error) => {
      alert(
        error.response?.data?.message ||
          'Unable to remove product.',
      )
    },
  })

  const subtotal = cart.reduce(
    (total, product) =>
      total + Number(product.price) * product.quantity,
    0,
  )

  const deliveryCharge =
    subtotal === 0 || subtotal >= 1000 ? 0 : 50

  const total = subtotal + deliveryCharge

  const updateQuantity = (product, change) => {
    const newQuantity = product.quantity + change

    if (newQuantity < 1 || newQuantity > product.stock_quantity) {
      return
    }

    updateMutation.mutate({
      cartItemId: product.cart_item_id,
      quantity: newQuantity,
    })
  }

  const removeProduct = (cartItemId) => {
    removeMutation.mutate(cartItemId)
  }

  const clearCart = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to clear your cart?',
    )

    if (!confirmed) return

    try {
      await Promise.all(
        cart.map((product) =>
          removeCartItem(product.cart_item_id),
        ),
      )

      queryClient.invalidateQueries({ queryKey: ['cart'] })
    } catch (error) {
      alert(
        error.response?.data?.message ||
          'Unable to clear your cart.',
      )

      queryClient.invalidateQueries({ queryKey: ['cart'] })
    }
  }

  if (isLoading) {
    return (
      <section className={styles.cartPage}>
        <div className={styles.pageHeader}>
          <div>
            <span className={styles.eyebrow}>SHOPPING BAG</span>
            <h1>My Shopping Cart</h1>
          </div>
        </div>
        <p>Loading your cart...</p>
      </section>
    )
  }

  if (isError) {
    return (
      <section className={styles.cartPage}>
        <h2>Unable to load your cart</h2>
        <p>
          {error.response?.data?.message ||
            'Something went wrong. Please try again.'}
        </p>
        <button
          type="button"
          onClick={() =>
            queryClient.invalidateQueries({ queryKey: ['cart'] })
          }
        >
          Try Again
        </button>
      </section>
    )
  }

  return (
    <section className={styles.cartPage}>
      <div className={styles.pageHeader}>
        <div>
          <span className={styles.eyebrow}>SHOPPING BAG</span>
          <h1>My Shopping Cart</h1>
          <p>Review your products before placing your order.</p>
        </div>

        <div className={styles.cartCount}>
          <ShoppingCart size={19} />
          <span>
            {cart.reduce(
              (count, product) => count + product.quantity,
              0,
            )}{' '}
            Items
          </span>
        </div>
      </div>

      {cart.length > 0 ? (
        <div className={styles.cartLayout}>
          <div className={styles.cartItemsSection}>
            <div className={styles.cartToolbar}>
              <h2>Cart Items ({cart.length})</h2>

              <button
                type="button"
                onClick={clearCart}
                disabled={removeMutation.isPending}
              >
                <Trash2 size={16} />
                Clear Cart
              </button>
            </div>

            <div className={styles.cartItems}>
              {cart.map((product) => (
                <article
                  className={styles.cartItem}
                  key={product.cart_item_id}
                >
                  <div className={styles.productImage}>
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.product_name}
                      />
                    ) : (
                      <ShoppingBag size={32} />
                    )}
                  </div>

                  <div className={styles.productDetails}>
                    <span className={styles.category}>
                      ShopSphere Product
                    </span>

                    <h3>{product.product_name}</h3>

                    <p className={styles.stock}>
                      {product.stock_quantity > 0
                        ? 'In Stock'
                        : 'Out of Stock'}
                    </p>

                    <strong>
                      ₹{Number(product.price).toLocaleString('en-IN')}
                    </strong>

                    <div className={styles.mobileActions}>
                      <div className={styles.quantityControl}>
                        <button
                          type="button"
                          onClick={() => updateQuantity(product, -1)}
                          disabled={
                            product.quantity <= 1 ||
                            updateMutation.isPending
                          }
                          aria-label="Decrease quantity"
                        >
                          <Minus size={14} />
                        </button>

                        <span>{product.quantity}</span>

                        <button
                          type="button"
                          onClick={() => updateQuantity(product, 1)}
                          disabled={
                            product.quantity >= product.stock_quantity ||
                            updateMutation.isPending
                          }
                          aria-label="Increase quantity"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <button
                        type="button"
                        className={styles.removeButton}
                        onClick={() =>
                          removeProduct(product.cart_item_id)
                        }
                        disabled={removeMutation.isPending}
                      >
                        <Trash2 size={15} />
                        Remove
                      </button>
                    </div>
                  </div>

                  <div className={styles.desktopActions}>
                    <div className={styles.quantityControl}>
                      <button
                        type="button"
                        onClick={() => updateQuantity(product, -1)}
                        disabled={
                          product.quantity <= 1 ||
                          updateMutation.isPending
                        }
                        aria-label="Decrease quantity"
                      >
                        <Minus size={14} />
                      </button>

                      <span>{product.quantity}</span>

                      <button
                        type="button"
                        onClick={() => updateQuantity(product, 1)}
                        disabled={
                          product.quantity >= product.stock_quantity ||
                          updateMutation.isPending
                        }
                        aria-label="Increase quantity"
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <strong className={styles.itemTotal}>
                      ₹
                      {(
                        Number(product.price) * product.quantity
                      ).toLocaleString('en-IN')}
                    </strong>

                    <button
                      type="button"
                      className={styles.removeButton}
                      onClick={() =>
                        removeProduct(product.cart_item_id)
                      }
                      disabled={removeMutation.isPending}
                      aria-label="Remove product"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </article>
              ))}
            </div>

            <Link
              to="/customer/products"
              className={styles.continueShopping}
            >
              <ArrowRight size={16} />
              Continue Shopping
            </Link>
          </div>

          <aside className={styles.summaryCard}>
            <h2>Order Summary</h2>

            <div className={styles.summaryRow}>
              <span>Subtotal</span>
              <strong>
                ₹{subtotal.toLocaleString('en-IN')}
              </strong>
            </div>

            <div className={styles.summaryRow}>
              <span>Delivery Charge</span>
              <strong>
                {deliveryCharge === 0
                  ? 'FREE'
                  : `₹${deliveryCharge}`}
              </strong>
            </div>

            <div className={styles.freeDeliveryNote}>
              <Truck size={16} />
              {subtotal >= 1000
                ? 'You have free delivery!'
                : 'Add more products for free delivery.'}
            </div>

            <div className={styles.summaryDivider} />

            <div className={styles.totalRow}>
              <span>Total Amount</span>
              <strong>
                ₹{total.toLocaleString('en-IN')}
              </strong>
            </div>

            <button
              type="button"
              className={styles.checkoutButton}
              onClick={() => navigate('/customer/checkout')}
            >
              Proceed to Checkout
              <ArrowRight size={18} />
            </button>

            <div className={styles.secureNote}>
              <ShieldCheck size={17} />
              Secure and safe shopping
            </div>

            <div className={styles.paymentNote}>
              <Tag size={16} />
              Payment options available at checkout.
            </div>
          </aside>
        </div>
      ) : (
        <div className={styles.emptyCart}>
          <div className={styles.emptyIcon}>
            <ShoppingBag size={43} />
          </div>

          <h2>Your Cart is Empty</h2>

          <p>
            Looks like you haven't added anything to your cart yet.
            Explore our products and find something you love.
          </p>

          <Link to="/customer/products">
            Start Shopping
            <ArrowRight size={17} />
          </Link>
        </div>
      )}
    </section>
  )
}

export default CustomerCart
