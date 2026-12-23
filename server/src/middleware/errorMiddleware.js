
const errorMiddleware = (err, req, res, next) => {
  console.error('Error:', err)

  let statusCode = err.statusCode || 500
  let message = err.message || 'Something went wrong'

  // Duplicate entry error (MySQL)
  if (err.code === 'ER_DUP_ENTRY') {
    statusCode = 409
    message = 'This record already exists'
  }

  // Foreign key constraint error (MySQL)
  if (
    err.code === 'ER_NO_REFERENCED_ROW_2' ||
    err.code === 'ER_ROW_IS_REFERENCED_2'
  ) {
    statusCode = 400
    message = 'Related record not found or is in use'
  }

  // Invalid JSON request
  if (err.type === 'entity.parse.failed') {
    statusCode = 400
    message = 'Invalid JSON request body'
  }

  res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500
        ? 'Internal server error'
        : message
  })
}

export default errorMiddleware
