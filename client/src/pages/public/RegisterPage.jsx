
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UserRound, Store, Eye, EyeOff } from 'lucide-react'

import BrandLogo from '../../components/BrandLogo'
import { registerUser } from '../../services/authService'
import styles from './RegisterPage.module.css'

function RegisterPage() {
  const navigate = useNavigate()

  const [role, setRole] = useState('customer')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (phone && !/^[6-9]\d{9}$/.test(phone)) {
      setError(
        'Enter a valid 10-digit Indian mobile number or leave it empty.',
      )
      return
    }

    try {
      setLoading(true)

      const response = await registerUser({
        fullName,
        email,
        phone: phone || null,
        password,
        role,
      })

      if (response.success) {
        alert(response.message)
        navigate('/login', { replace: true })
      }
    } catch (error) {
      const message =
        error.response?.data?.message ||
        error.response?.data?.errors?.[0]?.msg ||
        'Registration failed. Please try again.'

      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className={styles.page}>
      <section className={styles.brandSection}>
        <Link to="/">
          <BrandLogo />
        </Link>
        <h1>Join ShopSphere</h1>
        <p>Create your account and start your journey with us.</p>
        <div className={styles.brandMessage}>
          SHOP SMART • LIVE BETTER.
        </div>
      </section>

      <section className={styles.formSection}>
        <div className={styles.formContainer}>
          <Link to="/" className={styles.backLink}>
            ← Back to Home
          </Link>

          <h2>Create Account</h2>
          <p className={styles.subtitle}>
            Enter your details to get started.
          </p>

          <form onSubmit={handleSubmit}>
            <label>Account Type</label>

            <div className={styles.roleOptions}>
              <button
                type="button"
                className={`${styles.roleButton} ${
                  role === 'customer' ? styles.activeRole : ''
                }`}
                onClick={() => setRole('customer')}
              >
                <UserRound size={20} />
                Customer
              </button>

              <button
                type="button"
                className={`${styles.roleButton} ${
                  role === 'seller' ? styles.activeRole : ''
                }`}
                onClick={() => setRole('seller')}
              >
                <Store size={20} />
                Seller
              </button>
            </div>

            {role === 'seller' && (
              <p className={styles.sellerNote}>
                Seller accounts require admin approval before selling.
              </p>
            )}

            <label htmlFor="fullName">Full Name</label>
            <input
              id="fullName"
              type="text"
              placeholder="Enter your full name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              required
              minLength={3}
              maxLength={100}
            />

            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />

            <label htmlFor="phone">Phone Number (Optional)</label>
            <input
              id="phone"
              type="tel"
              inputMode="numeric"
              pattern="[6-9][0-9]{9}"
              maxLength={10}
              placeholder="10-digit Indian mobile number"
              value={phone}
              onChange={(event) =>
                setPhone(event.target.value.replace(/\D/g, '').slice(0, 10))
              }
            />

            <label htmlFor="password">Password</label>
            <div className={styles.passwordField}>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Create a password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={8}
                maxLength={72}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            <label htmlFor="confirmPassword">Confirm Password</label>
            <div className={styles.passwordField}>
              <input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(event.target.value)
                }
                required
                minLength={8}
                maxLength={72}
              />
              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                aria-label="Toggle confirm password visibility"
              >
                {showConfirmPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>

            {error && (
              <p role="alert" style={{ color: 'red' }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              className={styles.submitButton}
              disabled={loading}
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className={styles.loginText}>
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>
      </section>
    </main>
  )
}

export default RegisterPage
