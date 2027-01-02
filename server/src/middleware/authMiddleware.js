import jwt from 'jsonwebtoken'
import { getUserAuthStatusById } from '../models/userModel.js'


// Middleware to protect routes and verify JWT token
export const protect = async (req, res, next) => {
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

  let decoded
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET)
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token'
    })
  }

  if (!decoded || typeof decoded !== 'object' || !decoded.userId) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token'
    })
  }

  let currentUser
  try {
    currentUser = await getUserAuthStatusById(decoded.userId)
  } catch (error) {
    console.error('Authentication status lookup failed', {
      name: error instanceof Error ? error.name : 'UnknownError',
      code: typeof error?.code === 'string' ? error.code : 'UNKNOWN'
    })

    return res.status(500).json({
      success: false,
      message: 'Unable to authenticate request'
    })
  }

  if (!currentUser) {
    return res.status(401).json({
      success: false,
      message: 'User account not found'
    })
  }

  const tokenVersion = Number(decoded.tokenVersion ?? 0)
  if (
    !Number.isSafeInteger(tokenVersion) ||
    tokenVersion !== Number(currentUser.token_version) ||
    decoded.role !== currentUser.role
  ) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token'
    })
  }

  if (
    ['customer', 'seller'].includes(currentUser.role) &&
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
  return next()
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
