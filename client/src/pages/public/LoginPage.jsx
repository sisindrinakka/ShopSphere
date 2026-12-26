
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { useQueryClient } from '@tanstack/react-query'
import {
  ShoppingBag,
  Eye,
  EyeOff,
  ArrowLeft,
  ShieldCheck,
} from 'lucide-react'

import { loginUser } from '../../services/authService'
import { setUser } from '../../features/auth/authSlice'

import styles from './LoginPage.module.css'

function LoginPage() {
  const location = useLocation()
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const dispatch = useDispatch()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const handleSubmit = async (event) => {
    event.preventDefault()

    setError('')
    setLoading(true)

    try {
      const response = await loginUser({
        email,
        password,
      })

      const { token, user } = response

      queryClient.clear()
      localStorage.setItem('token', token)

      dispatch(setUser(user))

      if (user.role === 'customer') {
        navigate('/customer')
      } else if (user.role === 'seller') {
        if (user.sellerStatus === 'approved') {
          navigate('/seller')
        } else {
          navigate('/seller/registration-status')
        }
      } else if (user.role === 'admin') {
        navigate('/admin')
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Login failed. Please check your credentials.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.loginPage}>
      <div className={styles.loginLeft}>
        <Link to="/" className={styles.backLink}>
          <ArrowLeft size={18} />
          Back to Home
        </Link>

        <div className={styles.brandContent}>
          <div className={styles.brandIcon}>
            <ShoppingBag size={38} />
          </div>

          <h1>Welcome Back!</h1>
          <p>
            Your favourite shopping destination is waiting for you.
            Sign in and continue your ShopSphere journey.
          </p>

          <div className={styles.brandFeatures}>
            <div>
              <ShieldCheck size={20} />
              <span>A simple shopping experience</span>
            </div>
            <div>
              <ShoppingBag size={20} />
              <span>Everything in one place</span>
            </div>
          </div>
        </div>

        <p className={styles.brandTagline}>
          SHOP SMART <span>•</span> LIVE BETTER.
        </p>
      </div>

      <div className={styles.loginRight}>
        <div className={styles.loginCard}>
          <div className={styles.mobileLogo}>
            <ShoppingBag size={27} />
            <span>ShopSphere</span>
          </div>

          <span className={styles.formLabel}>WELCOME TO SHOPSPHERE</span>
          <h2>Sign In</h2>
          <p className={styles.subtitle}>
            Enter your account details to continue.
          </p>
          {location.state?.passwordResetSuccess && (
            <p className={styles.resetSuccess} role="status">
              {location.state.passwordResetSuccess}
            </p>
          )}

          <form onSubmit={handleSubmit}>
            <div className={styles.formGroup}>
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                placeholder="Enter your email address"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="password">Password</label>

              <div className={styles.passwordWrapper}>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />

                <button
                  type="button"
                  className={styles.passwordToggle}
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            <div className={styles.formOptions}>
              <label className={styles.rememberLabel}>
                <input type="checkbox" />
                Remember me
              </label>

              <Link to="/forgot-password">Forgot Password?</Link>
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
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <div className={styles.registerLink}>
            Don't have an account?
            <Link to="/register"> Create Account</Link>
          </div>

          <div className={styles.loginFooter}>
            <ShieldCheck size={16} />
            Your account security matters to us.
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
