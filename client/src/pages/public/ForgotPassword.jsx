import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle, KeyRound, Mail } from 'lucide-react'

import BrandLogo from '../../components/BrandLogo'
import {
  requestPasswordReset,
  verifyPasswordResetOtp,
  resetUserPassword,
} from '../../services/authService'
import styles from './ForgotPassword.module.css'

function ForgotPassword() {
  const navigate = useNavigate()
  const [step, setStep] = useState('email')
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [verificationToken, setVerificationToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [countdown, setCountdown] = useState(0)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [attemptsRemaining, setAttemptsRemaining] = useState(null)

  useEffect(() => {
    if (countdown <= 0) return undefined

    const timer = window.setInterval(() => {
      setCountdown((current) => Math.max(0, current - 1))
    }, 1000)

    return () => window.clearInterval(timer)
  }, [countdown])

  const requestOtp = async (event) => {
    event?.preventDefault()
    setLoading(true)
    setMessage('')
    setError('')

    try {
      const response = await requestPasswordReset(email.trim())
      setStep('otp')
      setCountdown(response.retryAfterSeconds || 60)
      setAttemptsRemaining(null)
      setOtp('')
      setMessage(response.message)
      if (response.developmentOtp) {
        setMessage(
          `Development OTP testing enabled. OTP: ${response.developmentOtp}`,
        )
      }
    } catch (requestError) {
      const retryAfter = requestError?.response?.data?.retryAfterSeconds
      if (retryAfter) setCountdown(retryAfter)
      setError(
        requestError?.response?.data?.message ||
          'Unable to send OTP. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  const verifyOtp = async (event) => {
    event.preventDefault()
    setLoading(true)
    setMessage('')
    setError('')

    try {
      const response = await verifyPasswordResetOtp(email.trim(), otp)
      setVerificationToken(response.verificationToken)
      setStep('password')
      setMessage('OTP verified successfully.')
    } catch (requestError) {
      const response = requestError?.response?.data
      setAttemptsRemaining(response?.attemptsRemaining ?? null)
      setError(response?.message || 'Unable to verify OTP.')
    } finally {
      setLoading(false)
    }
  }

  const resetPassword = async (event) => {
    event.preventDefault()
    setLoading(true)
    setMessage('')
    setError('')

    if (newPassword.length < 8 || newPassword.length > 72) {
      setError('New password must contain between 8 and 72 characters.')
      setLoading(false)
      return
    }

    if (!/[A-Z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      setError(
        'New password must contain at least one uppercase letter and one number.',
      )
      setLoading(false)
      return
    }

    if (newPassword !== confirmPassword) {
      setError('New password and confirm password do not match.')
      setLoading(false)
      return
    }

    try {
      await resetUserPassword(
        verificationToken,
        newPassword,
        confirmPassword,
      )
      navigate('/login', {
        replace: true,
        state: { passwordResetSuccess: 'Password reset successfully. Please sign in.' },
      })
    } catch (requestError) {
      setError(
        requestError?.response?.data?.message ||
          'Unable to reset password. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className={styles.page}>
      <section className={styles.brandSection}>
        <Link to="/" className={styles.brandLink}>
          <BrandLogo />
        </Link>
        <h1>Secure Account Recovery</h1>
        <p>Verify your email with a one-time code, then choose a new password.</p>
      </section>

      <section className={styles.formSection}>
        <div className={styles.card}>
          <Link to="/login" className={styles.backLink}>
            <ArrowLeft size={17} />
            Back to Login
          </Link>

          {step === 'email' && (
            <>
              <div className={styles.icon}><Mail size={26} /></div>
              <h2>Forgot Password</h2>
              <p className={styles.subtitle}>
                Enter your registered email address to receive a 6-digit OTP.
              </p>
              <form onSubmit={requestOtp}>
                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Enter your email address"
                  autoComplete="email"
                  required
                />
                {error && <p className={styles.errorMessage} role="alert">{error}</p>}
                {message && (
                  <p className={styles.successMessage} role="status">
                    <CheckCircle size={18} />
                    {message}
                  </p>
                )}
                <button type="submit" className={styles.submitButton} disabled={loading}>
                  {loading ? 'Sending...' : 'Send OTP'}
                </button>
              </form>
            </>
          )}

          {step === 'otp' && (
            <>
              <div className={styles.icon}><KeyRound size={26} /></div>
              <h2>Verify OTP</h2>
              <p className={styles.subtitle}>
                Enter the 6-digit code sent to {email}.
              </p>
              <form onSubmit={verifyOtp}>
                <label htmlFor="otp">One-Time Password</label>
                <input
                  id="otp"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]{6}"
                  minLength={6}
                  maxLength={6}
                  value={otp}
                  onChange={(event) =>
                    setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))
                  }
                  placeholder="6-digit OTP"
                  autoComplete="one-time-code"
                  required
                />
                {attemptsRemaining !== null && (
                  <p className={styles.subtitle}>
                    {attemptsRemaining} incorrect attempt(s) remaining.
                  </p>
                )}
                {error && <p className={styles.errorMessage} role="alert">{error}</p>}
                {message && (
                  <p className={styles.successMessage} role="status">
                    <CheckCircle size={18} />
                    {message}
                  </p>
                )}
                <button type="submit" className={styles.submitButton} disabled={loading}>
                  {loading ? 'Verifying...' : 'Verify OTP'}
                </button>
                <button
                  type="button"
                  className={styles.secondaryButton}
                  disabled={loading || countdown > 0}
                  onClick={requestOtp}
                >
                  {countdown > 0 ? `Resend OTP in ${countdown}s` : 'Resend OTP'}
                </button>
              </form>
            </>
          )}

          {step === 'password' && (
            <>
              <div className={styles.icon}><KeyRound size={26} /></div>
              <h2>Reset Password</h2>
              <p className={styles.subtitle}>Choose a strong new password.</p>
              <form onSubmit={resetPassword}>
                <label htmlFor="newPassword">New Password</label>
                <input
                  id="newPassword"
                  type="password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  minLength={8}
                  maxLength={72}
                  placeholder="Enter new password"
                  autoComplete="new-password"
                  required
                />
                <label htmlFor="confirmPassword">Confirm New Password</label>
                <input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  minLength={8}
                  maxLength={72}
                  placeholder="Confirm new password"
                  autoComplete="new-password"
                  required
                />
                {error && <p className={styles.errorMessage} role="alert">{error}</p>}
                <button type="submit" className={styles.submitButton} disabled={loading}>
                  {loading ? 'Resetting...' : 'Reset Password'}
                </button>
              </form>
            </>
          )}
        </div>
      </section>
    </main>
  )
}

export default ForgotPassword

