import jwt from 'jsonwebtoken'
import { getUserAuthStatusById } from '../models/userModel.js'


// Middleware to protect routes and verify JWT token
export const protect = async (req, res, next) => {
  try {
    // Get token from request headers
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      })
    }

    // Extract token
    const token = authHeader.split(' ')[1]

    // Verify token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    )

    const currentUser = await getUserAuthStatusById(decoded.userId)

    if (!currentUser) {
      return res.status(401).json({
        success: false,
        message: 'User account not found'
      })
    }

    if (
      decoded.role === 'customer' &&
      currentUser.role === 'customer' &&
      !currentUser.is_active
    ) {
      return res.status(403).json({
        success: false,
        message: 'Your account is inactive'
      })
    }

    // Attach user details to request
    req.user = decoded

    // Allow next function to execute
    next()

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token'
    })
  }
}

// Middleware to authorize based on user roles
export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      })
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Access forbidden. Insufficient permissions.'
      })
    }

    next()
  }
}
