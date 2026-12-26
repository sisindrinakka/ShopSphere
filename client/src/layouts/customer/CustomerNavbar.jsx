
import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  Search,
  Heart,
  ShoppingCart,
  Package,
  UserRound,
  Menu,
  X,
  Home,
  Grid2X2,
  LogOut,
} from 'lucide-react'

import BrandLogo from '../../components/BrandLogo'
import styles from './CustomerNavbar.module.css'
import { getWishlist } from '../../services/wishlistService'
import { getCart } from '../../services/cartService'

function CustomerNavbar() {
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [searchValue, setSearchValue] = useState('')

  // Fetch wishlist count from backend
  const { data: wishlistData } = useQuery({
    queryKey: ['wishlist'],
    queryFn: getWishlist,
  })

  const wishlistCount = wishlistData?.wishlist?.totalItems ?? 0

  // Fetch cart count from backend
  const { data: cartData } = useQuery({
    queryKey: ['cart'],
    queryFn: getCart,
  })

  const cartCount = cartData?.cart?.totalItems ?? 0

  const handleSearch = (event) => {
    event.preventDefault()

    if (searchValue.trim()) {
      navigate(
        `/customer/products?search=${encodeURIComponent(searchValue.trim())}`,
      )
    }
  }

  const closeMobileMenu = () => {
    setMobileMenuOpen(false)
  }

  return (
    <header className={styles.header}>
      <div className={styles.navbar}>
        <Link
          to="/customer"
          className={styles.logo}
          onClick={closeMobileMenu}
        >
          <BrandLogo />
        </Link>

        <form className={styles.searchForm} onSubmit={handleSearch}>
          <input
            type="search"
            placeholder="Search products..."
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
          />

          <button type="submit" aria-label="Search products">
            <Search size={20} />
          </button>
        </form>

        <button
          className={styles.mobileMenuButton}
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X size={25} /> : <Menu size={25} />}
        </button>

        <nav
          className={`${styles.navLinks} ${
            mobileMenuOpen ? styles.showMenu : ''
          }`}
        >
          <NavLink
            to="/customer"
            end
            className={({ isActive }) =>
              isActive ? styles.activeLink : ''
            }
            onClick={closeMobileMenu}
          >
            <Home size={17} />
            Home
          </NavLink>

          <NavLink
            to="/customer/products"
            className={({ isActive }) =>
              isActive ? styles.activeLink : ''
            }
            onClick={closeMobileMenu}
          >
            Products
          </NavLink>

          <NavLink
            to="/customer/categories"
            className={({ isActive }) =>
              isActive ? styles.activeLink : ''
            }
            onClick={closeMobileMenu}
          >
            <Grid2X2 size={17} />
            Categories
          </NavLink>

          <NavLink
            to="/customer/wishlist"
            className={({ isActive }) =>
              isActive ? styles.activeLink : ''
            }
            onClick={closeMobileMenu}
          >
            <Heart size={18} />
            Wishlist
            <span className={styles.cartCount}>
              {wishlistCount}
            </span>
          </NavLink>

          <NavLink
            to="/customer/cart"
            className={({ isActive }) =>
              isActive ? styles.activeLink : ''
            }
            onClick={closeMobileMenu}
          >
            <ShoppingCart size={18} />
            Cart
            <span className={styles.cartCount}>
              {cartCount}
            </span>
          </NavLink>

          <NavLink
            to="/customer/orders"
            className={({ isActive }) =>
              isActive ? styles.activeLink : ''
            }
            onClick={closeMobileMenu}
          >
            <Package size={18} />
            My Orders
          </NavLink>

          <div className={styles.profileWrapper}>
            <button
              className={styles.profileButton}
              onClick={() => setProfileOpen(!profileOpen)}
            >
              <UserRound size={19} />
              Profile
            </button>

            {profileOpen && (
              <div className={styles.profileDropdown}>
                <Link
                  to="/customer/profile"
                  onClick={() => {
                    setProfileOpen(false)
                    closeMobileMenu()
                  }}
                >
                  My Profile
                </Link>

                <Link
                  to="/customer/logout"
                  onClick={() => {
                    setProfileOpen(false)
                    closeMobileMenu()
                  }}
                >
                  <LogOut size={16} />
                  Logout
                </Link>
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  )
}

export default CustomerNavbar
