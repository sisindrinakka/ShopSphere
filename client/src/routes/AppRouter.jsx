
import { Navigate, Routes, Route } from 'react-router-dom'

import LandingPage from '../pages/public/LandingPage'
import LoginPage from '../pages/public/LoginPage'
import RegisterPage from '../pages/public/RegisterPage'
import ForgotPassword from '../pages/public/ForgotPassword'

import ProtectedRoute from '../features/auth/ProtectedRoute'

// Customer
import CustomerLayout from '../layouts/customer/CustomerLayout'
import CustomerHome from '../pages/customer/CustomerHome'
import CustomerProducts from '../pages/customer/CustomerProducts'
import CustomerCategories from '../pages/customer/CustomerCategories'
import CustomerProductDetails from '../pages/customer/CustomerProductDetails'
import CustomerWishlist from '../pages/customer/CustomerWishlist'
import CustomerCart from '../pages/customer/CustomerCart'
import CustomerCheckout from '../pages/customer/CustomerCheckout'
import CustomerOrderConfirmation from '../pages/customer/CustomerOrderConfirmation'
import CustomerOrders from '../pages/customer/CustomerOrders'
import CustomerOrderDetails from '../pages/customer/CustomerOrderDetails'
import CustomerProfile from '../pages/customer/CustomerProfile'
import CustomerAddresses from '../pages/customer/CustomerAddresses'
import CustomerChangePassword from '../pages/customer/CustomerChangePassword'
import CustomerLogout from '../pages/customer/CustomerLogout'

// Seller
import SellerLayout from '../layouts/seller/SellerLayout'
import SellerRegistrationStatus from '../pages/seller/SellerRegistrationStatus'
import SellerDashboard from '../pages/seller/SellerDashboard'
import SellerProducts from '../pages/seller/SellerProducts'
import SellerAddProduct from '../pages/seller/SellerAddProduct'
import SellerEditProduct from '../pages/seller/SellerEditProduct'
import SellerOrders from '../pages/seller/SellerOrders'
import SellerOrderDetails from '../pages/seller/SellerOrderDetails'
import SellerReports from '../pages/seller/SellerReports'
import SellerNotifications from '../pages/seller/SellerNotifications'
import SellerReviews from '../pages/seller/SellerReviews'
import SellerProfile from '../pages/seller/SellerProfile'
import SellerChangePassword from '../pages/seller/SellerChangePassword'
import SellerLogout from '../pages/seller/SellerLogout'

// Admin
import AdminLayout from '../layouts/admin/AdminLayout'
import AdminDashboard from '../pages/admin/AdminDashboard'
import AdminUsers from '../pages/admin/AdminUsers'
import AdminSellers from '../pages/admin/AdminSellers'
import AdminProducts from '../pages/admin/AdminProducts'
import AdminCategories from '../pages/admin/AdminCategories'
import AdminOrders from '../pages/admin/AdminOrders'
import AdminReports from '../pages/admin/AdminReports'
import AdminNotifications from '../pages/admin/AdminNotifications'
import AdminProfile from '../pages/admin/AdminProfile'
import AdminChangePassword from '../pages/admin/AdminChangePassword'
import AdminLogout from '../pages/admin/AdminLogout'

function AppRouter() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Customer Protected Routes */}
      <Route element={<ProtectedRoute allowedRoles={['customer']} />}>
        <Route path="/customer" element={<CustomerLayout />}>
          <Route index element={<CustomerHome />} />
          <Route path="products" element={<CustomerProducts />} />
          <Route path="categories" element={<CustomerCategories />} />
          <Route path="products/:productId" element={<CustomerProductDetails />} />
          <Route path="wishlist" element={<CustomerWishlist />} />
          <Route path="cart" element={<CustomerCart />} />
          <Route path="checkout" element={<CustomerCheckout />} />
          <Route path="order-confirmation" element={<CustomerOrderConfirmation />} />
          <Route path="orders" element={<CustomerOrders />} />
          <Route path="orders/:orderId" element={<CustomerOrderDetails />} />
          <Route path="profile" element={<CustomerProfile />} />
          <Route path="addresses" element={<CustomerAddresses />} />
          <Route path="change-password" element={<CustomerChangePassword />} />
          <Route path="logout" element={<CustomerLogout />} />
        </Route>
      </Route>

      {/* Seller Protected Routes */}
      <Route element={<ProtectedRoute allowedRoles={['seller']} />}>
        <Route path="/seller" element={<SellerLayout />}>

          {/* Available to all registered sellers */}
          <Route
            path="registration-status"
            element={<SellerRegistrationStatus />}
          />
          <Route path="logout" element={<SellerLogout />} />

          {/* Approved Seller Routes */}
          <Route
            element={
              <ProtectedRoute
                allowedRoles={['seller']}
                requireApprovedSeller
              />
            }
          >
            <Route index element={<SellerDashboard />} />
            <Route path="products" element={<SellerProducts />} />
            <Route path="products/add" element={<SellerAddProduct />} />
            <Route path="products/edit/:id" element={<SellerEditProduct />} />
            <Route path="orders" element={<SellerOrders />} />
            <Route
              path="orders/:sellerOrderId"
              element={<SellerOrderDetails />}
            />
            <Route path="reports" element={<SellerReports />} />
            <Route path="reviews" element={<SellerReviews />} />
            <Route path="notifications" element={<SellerNotifications />} />
            <Route path="profile" element={<SellerProfile />} />
            <Route path="change-password" element={<SellerChangePassword />} />
          </Route>
        </Route>
      </Route>

      {/* Admin Protected Routes */}
      <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="sellers" element={<AdminSellers />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="notifications" element={<AdminNotifications />} />
          <Route path="profile" element={<AdminProfile />} />
          <Route path="change-password" element={<AdminChangePassword />} />
          <Route path="logout" element={<AdminLogout />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default AppRouter
