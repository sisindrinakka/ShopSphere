
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import {
  Smartphone,
  Shirt,
  CookingPot,
  BookOpen,
  Dumbbell,
  ArrowRight,
  ShoppingBag,
} from 'lucide-react'

import styles from './CustomerCategories.module.css'
import { getCategories } from '../../services/categoryService'

const categoryDesigns = {
  Electronics: {
    icon: Smartphone,
    description: 'Discover smartphones, gadgets and electronic essentials.',
    color: '#E8F1FF',
  },
  Fashion: {
    icon: Shirt,
    description: 'Explore stylish clothing and fashion accessories.',
    color: '#FCE7F3',
  },
  'Home & Kitchen': {
    icon: CookingPot,
    description: 'Make your home better with useful everyday products.',
    color: '#FFF0D9',
  },
  Books: {
    icon: BookOpen,
    description: 'Find books for learning, knowledge and entertainment.',
    color: '#E8F8EE',
  },
  Sports: {
    icon: Dumbbell,
    description: 'Get sports equipment and fitness essentials.',
    color: '#F0EAFE',
  },
}

function CustomerCategories() {
  const navigate = useNavigate()

  const {
    data,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  })

  const categories = data?.categories || []

  const handleCategoryClick = (categoryId) => {
    navigate(`/customer/products?categoryId=${categoryId}`)
  }

  if (isLoading) {
    return (
      <section className={styles.categoriesPage}>
        <div className={styles.pageHeader}>
          <span className={styles.eyebrow}>EXPLORE SHOPSPHERE</span>
          <h1>Shop by Category</h1>
          <p>Loading categories...</p>
        </div>
      </section>
    )
  }

  if (isError) {
    return (
      <section className={styles.categoriesPage}>
        <div className={styles.pageHeader}>
          <h1>Unable to load categories</h1>
          <p>
            {error?.response?.data?.message ||
              'Something went wrong. Please try again.'}
          </p>
        </div>
      </section>
    )
  }

  return (
    <section className={styles.categoriesPage}>
      <div className={styles.pageHeader}>
        <span className={styles.eyebrow}>EXPLORE SHOPSPHERE</span>
        <h1>Shop by Category</h1>
        <p>
          Discover products from your favourite categories and find
          everything you need in one place.
        </p>
      </div>

      <div className={styles.categoryGrid}>
        {categories.map((category) => {
          const design = categoryDesigns[category.category_name]
          const CategoryIcon = design?.icon || ShoppingBag

          return (
            <article
              className={styles.categoryCard}
              key={category.category_id}
            >
              <div
                className={styles.categoryIcon}
                style={{
                  backgroundColor: design?.color || '#E8F1FF',
                }}
              >
                <CategoryIcon size={42} strokeWidth={1.7} />
              </div>

              <div className={styles.categoryContent}>
                <h2>{category.category_name}</h2>
                <p>
                  {category.description ||
                    design?.description ||
                    'Explore products in this category.'}
                </p>

                <button
                  type="button"
                  onClick={() =>
                    handleCategoryClick(category.category_id)
                  }
                >
                  Explore Products
                  <ArrowRight size={17} />
                </button>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export default CustomerCategories
