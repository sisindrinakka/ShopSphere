import rateLimit from 'express-rate-limit'

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,

  message: {
    success: false,
    message: 'Too many login attempts. Please wait 15 minutes before trying again.'
  },

  standardHeaders: true,
  legacyHeaders: false
})

export const registrationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,

  message: {
    success: false,
    message: 'Too many registration attempts. Please wait an hour before trying again.'
  },

  standardHeaders: true,
  legacyHeaders: false
})

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,

  message: {
    success: false,
    message: 'Too many requests. Please try again after 15 minutes.'
  },

  standardHeaders: true,
  legacyHeaders: false
})