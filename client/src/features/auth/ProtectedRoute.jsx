
import { Navigate, Outlet } from 'react-router-dom'
import { useSelector } from 'react-redux'

function ProtectedRoute({
  allowedRoles,
  requireApprovedSeller = false,
}) {
  const { user, isAuthenticated, authChecked } = useSelector(
    (state) => state.auth,
  )

  if (!authChecked) {
    return <div>Checking authentication...</div>
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />
  }

  if (
    allowedRoles?.includes('seller') &&
    user.role === 'seller' &&
    user.isActive === false
  ) {
    return <Navigate to="/login" replace />
  }

  if (
    requireApprovedSeller &&
    user.role === 'seller' &&
    user.sellerStatus !== 'approved'
  ) {
    return <Navigate to="/seller/registration-status" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
