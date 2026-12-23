
import { Link } from 'react-router-dom'
import { Mail, Phone } from 'lucide-react'

import BrandLogo from '../../components/BrandLogo'
import styles from './CustomerFooter.module.css'

function CustomerFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.brandSection}>
          <BrandLogo alt="ShopSphere Logo" />

          <p>
            Discover amazing products and enjoy a smarter shopping
            experience with ShopSphere.
          </p>

          <div className={styles.socialLinks}>
            <a href="https://www.instagram.com/" target="_blank" rel="noreferrer">
              Instagram
            </a>
            <a href="https://www.facebook.com/" target="_blank" rel="noreferrer">
              Facebook
            </a>
            <a href="https://www.twitter.com/" target="_blank" rel="noreferrer">
              Twitter
            </a>
          </div>
        </div>

        <div className={styles.linkSection}>
          <h3>Quick Links</h3>
          <Link to="/">Home</Link>
          <Link to="/customer/products">Products</Link>
          <Link to="/customer/categories">Categories</Link>
        </div>

        <div className={styles.linkSection}>
          <h3>My Account</h3>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
          <Link to="/customer/orders">My Orders</Link>
          <Link to="/customer/profile">My Profile</Link>
        </div>

        <div className={styles.contactSection}>
          <h3>Contact Us</h3>

          <p>
            <Mail size={16} />
            support@shopsphere.com
          </p>

          <p>
            <Phone size={16} />
            Customer Support
          </p>
        </div>
      </div>

      <div className={styles.bottomBar}>
        <p>© {new Date().getFullYear()} ShopSphere. All rights reserved.</p>
        <p>SHOP SMART • LIVE BETTER.</p>
      </div>
    </footer>
  )
}

export default CustomerFooter
