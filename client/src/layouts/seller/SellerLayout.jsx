
import { Outlet } from 'react-router-dom'

import SellerNavbar from './SellerNavbar'
import SellerFooter from './SellerFooter'
import styles from './SellerLayout.module.css'

function SellerLayout() {
  return (
    <div className={styles.layout}>
      <SellerNavbar />

      <main className={styles.main}>
        <Outlet />
      </main>

      <SellerFooter />
    </div>
  )
}

export default SellerLayout
