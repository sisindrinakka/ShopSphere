import { Outlet } from 'react-router-dom'

import CustomerNavbar from './CustomerNavbar'
import CustomerFooter from './CustomerFooter'
import styles from './CustomerLayout.module.css'

function CustomerLayout() {
  return (
    <div className={styles.layout}>
      <CustomerNavbar />

      <main className={styles.main}>
        <Outlet />
      </main>

      <CustomerFooter />
    </div>
  )
}

export default CustomerLayout