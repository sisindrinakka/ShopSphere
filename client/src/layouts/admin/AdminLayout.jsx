
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Store,
  Package,
  FolderKanban,
  ShoppingBag,
  ChartNoAxesCombined,
  Bell,
  UserRound,
  LockKeyhole,
  LogOut,
  Menu,
  X,
  ShieldCheck,
} from 'lucide-react'
import styles from './AdminLayout.module.css'
import { getUserProfile } from '../../services/authService'

const navigation = [
  { label: 'Dashboard', path: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Users', path: '/admin/users', icon: Users },
  { label: 'Sellers', path: '/admin/sellers', icon: Store },
  { label: 'Products', path: '/admin/products', icon: Package },
  { label: 'Categories', path: '/admin/categories', icon: FolderKanban },
  { label: 'Orders', path: '/admin/orders', icon: ShoppingBag },
  { label: 'Sales & Reports', path: '/admin/reports', icon: ChartNoAxesCombined },
  { label: 'Notifications', path: '/admin/notifications', icon: Bell },
]

const accountNavigation = [
  { label: 'My Profile', path: '/admin/profile', icon: UserRound },
  { label: 'Change Password', path: '/admin/change-password', icon: LockKeyhole },
]

function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const navigate = useNavigate()
  const { data: profileData } = useQuery({
    queryKey: ['profile'],
    queryFn: getUserProfile,
  })
  const adminName = profileData?.user?.fullName || 'Admin'

  const closeSidebar = () => setSidebarOpen(false)

  const handleLogout = () => {
    closeSidebar()
    navigate('/admin/logout')
  }

  return (
    <div className={styles.adminLayout}>
      {sidebarOpen && (
        <button
          className={styles.overlay}
          onClick={closeSidebar}
          aria-label="Close sidebar"
        />
      )}

      <aside
        className={`${styles.sidebar} ${
          sidebarOpen ? styles.sidebarOpen : ''
        }`}
      >
        <div className={styles.brand}>
          <div className={styles.brandIcon}>
            <ShoppingBag size={23} />
          </div>

          <div>
            <h2>ShopSphere</h2>
            <span>ADMIN PANEL</span>
          </div>

          <button
            className={styles.closeSidebar}
            onClick={closeSidebar}
            aria-label="Close menu"
          >
            <X size={21} />
          </button>
        </div>

        <div className={styles.adminInfo}>
          <div className={styles.adminAvatar}>
            <ShieldCheck size={23} />
          </div>

          <div>
            <strong>{adminName}</strong>
            <span>Administrator</span>
          </div>
        </div>

        <div className={styles.navSection}>
          <p className={styles.navHeading}>MAIN MENU</p>

          <nav className={styles.navigation}>
            {navigation.map((item) => {
              const Icon = item.icon

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  onClick={closeSidebar}
                  className={({ isActive }) =>
                    `${styles.navLink} ${
                      isActive ? styles.activeLink : ''
                    }`
                  }
                >
                  <Icon size={19} />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </nav>
        </div>

        <div className={styles.navSection}>
          <p className={styles.navHeading}>ACCOUNT</p>

          <nav className={styles.navigation}>
            {accountNavigation.map((item) => {
              const Icon = item.icon

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={closeSidebar}
                  className={({ isActive }) =>
                    `${styles.navLink} ${
                      isActive ? styles.activeLink : ''
                    }`
                  }
                >
                  <Icon size={19} />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}

            <button
              className={styles.logoutLink}
              onClick={handleLogout}
            >
              <LogOut size={19} />
              <span>Logout</span>
            </button>
          </nav>
        </div>

        <div className={styles.sidebarFooter}>
          <p>SHOP SMART • LIVE BETTER.</p>
          <span>ShopSphere Admin Portal</span>
        </div>
      </aside>

      <div className={styles.mainArea}>
        <header className={styles.topbar}>
          <div className={styles.topbarLeft}>
            <button
              className={styles.menuButton}
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={23} />
            </button>

            <div>
              <h3>Admin Portal</h3>
              <span>Manage your ShopSphere store</span>
            </div>
          </div>

          <div className={styles.topbarRight}>
            <button
              className={styles.notificationButton}
              onClick={() => navigate('/admin/notifications')}
              aria-label="Notifications"
            >
              <Bell size={20} />
            </button>

            <div className={styles.topbarProfile}>
              <div className={styles.smallAvatar}>
                <UserRound size={18} />
              </div>

              <div>
                <strong>{adminName}</strong>
                <span>Administrator</span>
              </div>
            </div>
          </div>
        </header>

        <main className={styles.pageContent}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
