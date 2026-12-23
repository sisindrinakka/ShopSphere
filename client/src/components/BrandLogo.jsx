
import logo from '../assets/shopsphere-logo.png'
import styles from './BrandLogo.module.css'

function BrandLogo({ className = '', alt = 'ShopSphere' }) {
  return (
    <img
      src={logo}
      alt={alt}
      className={`${styles.logo} ${className}`}
    />
  )
}

export default BrandLogo
