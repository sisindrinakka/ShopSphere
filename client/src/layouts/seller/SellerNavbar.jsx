
import { Link } from 'react-router-dom'
import { Store, LayoutDashboard, Package, ShoppingBag, UserRound } from 'lucide-react'

import styles from './SellerNavbar.module.css'

function SellerNavbar() {
  return (
    <header className={styles.navbar}>
      <Link to="/seller" className={styles.brand}>
        <Store size={27} />
        <span>ShopSphere <small>SELLER</small></span>
      </Link>

      <nav className={styles.navigation}>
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

        <Link to="/seller/profile">
          <UserRound size={18} />
          Profile
        </Link>
      </nav>
    </header>
  )
}

export default SellerNavbar
