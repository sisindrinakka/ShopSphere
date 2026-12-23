import { Link } from 'react-router-dom'
import BrandLogo from '../../components/BrandLogo'
import {
  ShoppingBag,
  ArrowRight,
  ShieldCheck,
  Truck,
  Headphones,
  Menu,
  Sparkles,
} from 'lucide-react'

import styles from './LandingPage.module.css'

const categories = [
  { name: 'Electronics', icon: '💻', description: 'Latest technology' },
  { name: 'Fashion', icon: '👕', description: 'Style your way' },
  { name: 'Home & Kitchen', icon: '🏠', description: 'Make life easier' },
  { name: 'Books', icon: '📚', description: 'Explore new worlds' },
  { name: 'Sports', icon: '⚽', description: 'Stay active' },
]

const benefits = [
  {
    icon: <ShieldCheck size={28} />,
    title: 'Trusted Shopping',
    description: 'Enjoy a simple and secure shopping experience.',
  },
  {
    icon: <Truck size={28} />,
    title: 'Easy Ordering',
    description: 'Find your products and place orders with ease.',
  },
  {
    icon: <Headphones size={28} />,
    title: 'Customer Support',
    description: 'We are here to help with your shopping journey.',
  },
]

function LandingPage() {
  return (
    <div className={styles.landingPage}>
      <header className={styles.navbar}>
        <Link to="/" className={styles.logo}>
          <BrandLogo />
        </Link>

        <nav className={styles.navLinks}>
          <a href="#about">About</a>
          <a href="#categories">Categories</a>
          <a href="#benefits">Why ShopSphere</a>
        </nav>

        <div className={styles.navActions}>
          <Link to="/login" className={styles.loginButton}>
            Login
          </Link>
          <Link to="/register" className={styles.signupButton}>
            Sign Up
          </Link>
        </div>

        <button className={styles.mobileMenu} aria-label="Open menu">
          <Menu size={25} />
        </button>
      </header>

      <main>
        <section className={styles.hero}>
          <div className={styles.heroContent}>
            <span className={styles.eyebrow}>
              <Sparkles size={16} />
              YOUR EVERYDAY SHOPPING DESTINATION
            </span>

            <h1>
              Everything You Love,
              <span> All in One Place.</span>
            </h1>

            <p>
              Discover products you love, explore new possibilities, and enjoy
              a better shopping experience with ShopSphere.
            </p>

            <div className={styles.heroActions}>
              <Link to="/login" className={styles.shopButton}>
                Shop Now <ArrowRight size={19} />
              </Link>
              <a href="#about" className={styles.learnButton}>
                Learn More
              </a>
            </div>

            <div className={styles.heroNote}>
              <ShieldCheck size={18} />
              A smarter way to shop.
            </div>
          </div>

          <div className={styles.heroVisual}>
            <div className={styles.visualGlow} />

            <div className={styles.mainProductCard}>
              <span className={styles.cardLabel}>DISCOVER MORE</span>
              <div className={styles.productEmoji}>🛍️</div>
              <h3>Your Next Favourite Find</h3>
              <p>Explore something amazing today.</p>
              <Link to="/login">
                Explore ShopSphere <ArrowRight size={16} />
              </Link>
            </div>

            <div className={styles.floatingCard}>
              <span>✨</span>
              <div>
                <strong>Great Finds</strong>
                <small>Just for you</small>
              </div>
            </div>

            <div className={styles.floatingCircle}>🛒</div>
          </div>
        </section>

        <section id="categories" className={styles.categoriesSection}>
          <div className={styles.sectionHeading}>
            <span>EXPLORE OUR COLLECTION</span>
            <h2>Shop by Category</h2>
            <p>Find what you need across different shopping categories.</p>
          </div>

          <div className={styles.categoryGrid}>
            {categories.map((category) => (
              <Link
                to="/login"
                className={styles.categoryCard}
                key={category.name}
              >
                <span className={styles.categoryIcon}>{category.icon}</span>
                <h3>{category.name}</h3>
                <p>{category.description}</p>
                <ArrowRight size={18} />
              </Link>
            ))}
          </div>
        </section>

        <section id="about" className={styles.aboutSection}>
          <div className={styles.aboutVisual}>
            <div className={styles.aboutEmoji}>💙</div>
            <span>SHOP SMART</span>
          </div>

          <div className={styles.aboutContent}>
            <span className={styles.sectionLabel}>ABOUT SHOPSPHERE</span>
            <h2>A Better Way to Discover and Shop</h2>
            <p>
              ShopSphere brings different product categories together in one
              convenient place. Our goal is to make discovering and shopping
              for products simple and enjoyable.
            </p>
            <Link to="/login" className={styles.aboutButton}>
              Get Started <ArrowRight size={18} />
            </Link>
          </div>
        </section>

        <section id="benefits" className={styles.benefitsSection}>
          <div className={styles.sectionHeading}>
            <span>THE SHOPSPHERE EXPERIENCE</span>
            <h2>Why Choose ShopSphere?</h2>
            <p>Designed to make your shopping journey easier.</p>
          </div>

          <div className={styles.benefitGrid}>
            {benefits.map((benefit) => (
              <article className={styles.benefitCard} key={benefit.title}>
                <div className={styles.benefitIcon}>{benefit.icon}</div>
                <h3>{benefit.title}</h3>
                <p>{benefit.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.ctaSection}>
          <h2>Ready to Explore ShopSphere?</h2>
          <p>Your next great find could be just one click away.</p>
          <Link to="/login" className={styles.ctaButton}>
            Start Shopping <ArrowRight size={18} />
          </Link>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerTop}>
          <Link to="/" className={styles.footerLogo}>
            <ShoppingBag size={27} />
            <span>ShopSphere</span>
          </Link>
          <p>SHOP SMART • LIVE BETTER.</p>
        </div>

        <div className={styles.footerBottom}>
          <span>© {new Date().getFullYear()} ShopSphere. All rights reserved.</span>
          <div>
            <a href="#about">About</a>
            <a href="#benefits">Contact</a>
            <a href="#about">Privacy</a>
            <a href="#about">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage