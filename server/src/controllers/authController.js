
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import {
  findUserByEmail,
  createUser,
  getUserProfileById,
  getUserPasswordHashById,
  updateUserPasswordHashById,
  updateUserProfileById,
  createPasswordResetOtp,
  getPasswordResetStatus,
  verifyPasswordResetOtp as verifyPasswordResetOtpModel,
  resetPasswordWithVerificationToken
} from '../models/userModel.js'
import { sendPasswordResetEmail } from '../config/mail.js'

//registration controller for both customer and seller
export const registerUser = async (req, res) => {
  try {
    const { fullName, email, password, role, phone } = req.body

    // Check required fields
    if (!fullName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email and password are required'
      })
    }

    // Allow only customer and seller registration
    const userRole = role || 'customer'

    if (!['customer', 'seller'].includes(userRole)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid registration role'
      })
    }

    // Check existing email
    const existingUser = await findUserByEmail(email)

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email already registered'
      })
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10)

    // Seller accounts need admin approval
    const sellerStatus =
      userRole === 'seller' ? 'pending' : null

    // Create user
    const userId = await createUser(
      fullName,
      email,
      passwordHash,
      userRole,
      sellerStatus,
      phone?.trim() || null
    )

    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      user: {
        userId,
        fullName,
        email,
        role: userRole,
        sellerStatus
      }
    })

  } catch (error) {
    console.error('Registration error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    })
  }
}

//login controller for both customer and seller
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      })
    }

    const user = await findUserByEmail(email)

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      })
    }

    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: 'Your account is inactive'
      })
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password_hash
    )

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      })
    }

    const token = jwt.sign(
      {
        userId: user.user_id,
        role: user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    )

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        userId: user.user_id,
        fullName: user.full_name,
        email: user.email,
        role: user.role,
        sellerStatus: user.seller_status,
        isActive: Boolean(user.is_active)
      }
    })

  } catch (error) {
    console.error('Login error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Internal server error'
    })
  }
}

// Controller to get user profile
export const getProfile = async (req, res) => {
  try {
    const user = await getUserProfileById(req.user.userId)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found'
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Profile accessed successfully',
      user: {
        userId: user.user_id,
        fullName: user.full_name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        sellerStatus: user.seller_status,
        isActive: Boolean(user.is_active),
        createdAt: user.created_at
      }
    })
  } catch (error) {
    console.error('Get Profile Error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch profile'
    })
  }
}

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body
    const user = await getUserPasswordHashById(req.user.userId)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User account not found'
      })
    }

    const isCurrentPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password_hash
    )

    if (!isCurrentPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      })
    }

    const passwordHash = await bcrypt.hash(newPassword, 10)
    const updatedRows = await updateUserPasswordHashById(
      req.user.userId,
      passwordHash
    )

    if (updatedRows !== 1) {
      return res.status(404).json({
        success: false,
        message: 'User account was not updated'
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Password updated successfully'
    })
  } catch (error) {
    console.error('Change Password Error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to update password'
    })
  }
}

export const forgotPassword = async (req, res) => {
  const genericMessage =
    'If the email address is registered, a 6-digit OTP has been sent.'

  try {
    const email = req.body.email.trim().toLowerCase()
    const user = await findUserByEmail(email)

    if (user && user.is_active) {
      const status = await getPasswordResetStatus(user.user_id)
      if (
        status?.resend_available_at &&
        new Date(status.resend_available_at).getTime() > Date.now()
      ) {
        const seconds = Math.max(
          1,
          Math.ceil(
            (new Date(status.resend_available_at).getTime() - Date.now()) / 1000
          )
        )
        return res.status(200).json({
          success: true,
          message: 'If the email address is registered, a 6-digit OTP has been sent.',
          retryAfterSeconds: seconds
        })
      }

      const otp = crypto.randomInt(100000, 1000000).toString()
      const otpHash = crypto
        .createHash('sha256')
        .update(otp)
        .digest('hex')
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000)
      const resendAvailableAt = new Date(Date.now() + 60 * 1000)

      await createPasswordResetOtp(
        user.user_id,
        otpHash,
        expiresAt,
        resendAvailableAt
      )

      try {
        await sendPasswordResetEmail(email, otp)
      } catch {
        // Keep the response generic even if email delivery fails.
      }

      if (process.env.NODE_ENV !== 'production') {
        return res.status(200).json({
          success: true,
          message: genericMessage,
          developmentOtp: otp
        })
      }
    }

    return res.status(200).json({
      success: true,
      message: genericMessage
    })
  } catch {
    return res.status(200).json({
      success: true,
      message: genericMessage
    })
  }
}

export const verifyPasswordResetOtp = async (req, res) => {
  try {
    const email = req.body.email.trim().toLowerCase()
    const otp = String(req.body.otp)
    const user = await findUserByEmail(email)

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'OTP is invalid or has expired'
      })
    }

    const otpHash = crypto
      .createHash('sha256')
      .update(otp)
      .digest('hex')
    const verificationToken = crypto.randomBytes(32).toString('hex')
    const verificationTokenHash = crypto
      .createHash('sha256')
      .update(verificationToken)
      .digest('hex')
    const verificationExpiresAt = new Date(Date.now() + 10 * 60 * 1000)

    const result = await verifyPasswordResetOtpModel(
      user.user_id,
      otpHash,
      verificationTokenHash,
      verificationExpiresAt
    )

    if (result.status === 'attempts_exceeded') {
      return res.status(429).json({
        success: false,
        message: 'Maximum OTP attempts exceeded'
      })
    }

    if (result.status === 'incorrect') {
      return res.status(400).json({
        success: false,
        message: 'OTP is incorrect',
        attemptsRemaining: result.attemptsRemaining
      })
    }

    if (result.status !== 'success') {
      return res.status(400).json({
        success: false,
        message: 'OTP is invalid or has expired'
      })
    }

    return res.status(200).json({
      success: true,
      message: 'OTP verified successfully',
      verificationToken
    })
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Unable to verify OTP'
    })
  }
}

export const updateSellerProfile = async (req, res) => {
  try {
    const fullName = req.body.fullName
    const phone = req.body.phone
    const updatedRows = await updateUserProfileById(
      req.user.userId,
      fullName,
      phone
    )

    if (updatedRows !== 1) {
      return res.status(404).json({
        success: false,
        message: 'Seller profile not found'
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully'
    })
  } catch (error) {
    console.error('Update Seller Profile Error:', error.message)

    return res.status(500).json({
      success: false,
      message: 'Unable to update seller profile'
    })
  }
}

export const resetPassword = async (req, res) => {
  try {
    const verificationTokenHash = crypto
      .createHash('sha256')
      .update(req.body.verificationToken)
      .digest('hex')
    const passwordHash = await bcrypt.hash(req.body.newPassword, 10)
    const result = await resetPasswordWithVerificationToken(
      verificationTokenHash,
      passwordHash
    )

    if (result.status !== 'success') {
      return res.status(400).json({
        success: false,
        message: 'Verification session is invalid or has expired'
      })
    }

    return res.status(200).json({
      success: true,
      message: 'Password reset successfully'
    })
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Unable to reset password'
    })
  }
}