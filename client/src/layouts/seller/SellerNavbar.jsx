
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { useQuery } from '@tanstack/react-query'
import {
  Store,
  LayoutDashboard,
  Package,
  ShoppingBag,
  UserRound,
  LogOut,
  Bell,
  Star,
} from 'lucide-react'

import styles from './SellerNavbar.module.css'
import { getSellerNotifications } from '../../services/sellerNotificationService'

function SellerNavbar() {
  const sellerStatus = useSelector(
    (state) => state.auth.user?.sellerStatus,
  )
  const isApproved = sellerStatus === 'approved'
  const { data: notificationData } = useQuery({
    queryKey: ['seller-notifications'],
    queryFn: getSellerNotifications,
    enabled: isApproved,
  })
  const unreadCount =
    notificationData?.data?.unreadCount || 0

  return (
    <header className={styles.navbar}>
      <Link to="/seller" className={styles.brand}>
        <Store size={27} />
        <span>ShopSphere <small>SELLER</small></span>
      </Link>

      <nav className={styles.navigation}>
        {isApproved && (
          <>
            <Link to="/seller">
              <LayoutDashboard size={18} />
              Dashboard
            </Link>

            <Link to="/seller/products">
              <Package size={18} />
              My Products
            </Link>

            <Link to="/seller/orders">
              <ShoppingBag size={18} />
              Orders
            </Link>

            <Link to="/seller/reviews">
              <Star size={18} />
              Reviews
            </Link>

            <Link to="/seller/profile">
              <UserRound size={18} />
              Profile
            </Link>

            <Link to="/seller/notifications">
              <Bell size={18} />
              Notifications
              {unreadCount > 0 && (
                <span>{unreadCount}</span>
              )}
            </Link>
          </>
        )}

        <Link to="/seller/logout">
          <LogOut size={18} />
          Logout
        </Link>
      </nav>
    </header>
  )
}

export default SellerNavbar
