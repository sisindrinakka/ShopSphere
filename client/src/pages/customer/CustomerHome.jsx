
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  ShoppingCart,
  ArrowRight,
  Headphones,
  Shirt,
  Home,
  BookOpen,
  Dumbbell,
  Smartphone,
  Star,
} from 'lucide-react'

import styles from './CustomerHome.module.css'

const banners = [
  {
    title: 'Discover Your Next Favourite',
    subtitle: 'Explore amazing products at great prices.',
    offer: 'SMART SHOPPING STARTS HERE',
    button: 'Explore Products',
    background: 'bannerOne',
  },
  {
    title: 'Upgrade Your Lifestyle',
    subtitle: 'Find products that make everyday better.',
    offer: 'NEW ARRIVALS',
    button: 'Shop Now',
    background: 'bannerTwo',
  },
  {
    title: 'Amazing Deals Await You',
    subtitle: 'Discover more. Shop smarter. Live better.',
    offer: 'YOUR SHOPPING DESTINATION',
    button: 'Start Shopping',
    background: 'bannerThree',
  },
]

const categories = [
  { name: 'Electronics', icon: Smartphone },
  { name: 'Fashion', icon: Shirt },
  { name: 'Home & Kitchen', icon: Home },
  { name: 'Books', icon: BookOpen },
  { name: 'Sports', icon: Dumbbell },
]

const products = [
  {
    id: 1,
    name: 'Wireless Headphones',
    price: 2499,
    category: 'Electronics',
    rating: 4.5,
    label: 'Featured',
  },
  {
    id: 2,
    name: 'Smart Watch',
    price: 3499,
    category: 'Electronics',
    rating: 4.3,
    label: 'Popular',
  },
  {
    id: 3,
    name: 'Casual T-Shirt',
    price: 799,
    category: 'Fashion',
    rating: 4.2,
    label: 'New',
  },
  {
    id: 4,
    name: 'Travel Backpack',
    price: 1299,
    category: 'Fashion',
    rating: 4.4,
    label: 'Featured',
  },
]

function CustomerHome() {
  const [activeBanner, setActiveBanner] = useState(0)
  const [wishlist, setWishlist] = useState([])

  const currentBanner = banners[activeBanner]

  const nextBanner = () => {
    setActiveBanner((previous) => (previous + 1) % banners.length)
  }

  const previousBanner = () => {
    setActiveBanner(
      (previous) => (previous - 1 + banners.length) % banners.length,
    )
  }

  const toggleWishlist = (productId) => {
    setWishlist((previous) =>
      previous.includes(productId)
        ? previous.filter((id) => id !== productId)
        : [...previous, productId],
    )
  }

  const renderProducts = (items) =>
    items.map((product) => (
      <article className={styles.productCard} key={product.id}>
        <div className={styles.productImage}>
          <span className={styles.productLabel}>{product.label}</span>

          <button
            className={styles.wishlistButton}
            onClick={() => toggleWishlist(product.id)}
            aria-label="Toggle wishlist"
          >
            <Heart
              size={19}
              fill={wishlist.includes(product.id) ? '#0866e8' : 'none'}
              color="#0866e8"
            />
          </button>

          <ShoppingCart size={42} color="#0866e8" />
        </div>

        <div className={styles.productInfo}>
          <span className={styles.productCategory}>{product.category}</span>
          <h3>{product.name}</h3>

          <div className={styles.rating}>
            <Star size={15} fill="#f59e0b" color="#f59e0b" />
            {product.rating}
          </div>

          <div className={styles.productBottom}>
            <strong>₹{product.price.toLocaleString('en-IN')}</strong>
            <button
              className={styles.addButton}
              onClick={() => alert('Cart integration will be added later.')}
            >
              Add
            </button>
          </div>
        </div>
      </article>
    ))

  return (
    <div className={styles.home}>
      <section className={`${styles.hero} ${styles[currentBanner.background]}`}>
        <button
          className={`${styles.sliderArrow} ${styles.previousArrow}`}
          onClick={previousBanner}
          aria-label="Previous banner"
        >
          <ChevronLeft size={24} />
        </button>

        <div className={styles.heroContent}>
          <span>{currentBanner.offer}</span>
          <h1>{currentBanner.title}</h1>
          <p>{currentBanner.subtitle}</p>
          <Link to="/customer/products" className={styles.heroButton}>
            {currentBanner.button}
            <ArrowRight size={18} />
          </Link>
        </div>

        <button
          className={`${styles.sliderArrow} ${styles.nextArrow}`}
          onClick={nextBanner}
          aria-label="Next banner"
        >
          <ChevronRight size={24} />
        </button>

        <div className={styles.sliderDots}>
          {banners.map((banner, index) => (
            <button
              key={banner.title}
              className={activeBanner === index ? styles.activeDot : ''}
              onClick={() => setActiveBanner(index)}
              aria-label={`Show banner ${index + 1}`}
            />
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.eyebrow}>EXPLORE COLLECTIONS</span>
            <h2>Shop by Categories</h2>
          </div>
          <Link to="/customer/categories">
            View All <ArrowRight size={17} />
          </Link>
        </div>

        <div className={styles.categoryGrid}>
          {categories.map((category) => {
            const Icon = category.icon

            return (
              <Link
                to="/customer/products"
                className={styles.categoryCard}
                key={category.name}
              >
                <div className={styles.categoryIcon}>
                  <Icon size={30} />
                </div>
                <h3>{category.name}</h3>
                <span>Explore <ArrowRight size={14} /></span>
              </Link>
            )
          })}
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.eyebrow}>HANDPICKED FOR YOU</span>
            <h2>Featured Products</h2>
          </div>
          <Link to="/customer/products">
            View All <ArrowRight size={17} />
          </Link>
        </div>

        <div className={styles.productGrid}>
          {renderProducts(products)}
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.eyebrow}>JUST ARRIVED</span>
            <h2>New Arrivals</h2>
          </div>
          <Link to="/customer/products">
            View All <ArrowRight size={17} />
          </Link>
        </div>

        <div className={styles.productGrid}>
          {renderProducts(products.slice(2))}
        </div>
      </section>

      <section className={styles.recommendation}>
        <div>
          <span>SHOP SMARTER</span>
          <h2>Find Something You'll Love</h2>
          <p>Explore our collections and discover your next favourite.</p>
        </div>
        <Link to="/customer/products">
          Explore Products <ArrowRight size={18} />
        </Link>
      </section>
    </div>
  )
}

export default CustomerHome
