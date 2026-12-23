
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import {
  findUserByEmail,
  createUser
} from '../models/userModel.js'

//registration controller for both customer and seller
export const registerUser = async (req, res) => {
  try {
    const { fullName, email, password, role } = req.body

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
      sellerStatus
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
        sellerStatus: user.seller_status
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
  return res.status(200).json({
    success: true,
    message: 'Profile accessed successfully',
    user: req.user
  })
}