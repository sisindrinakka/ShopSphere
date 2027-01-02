# ShopSphere - React, Node.js, Express.js & MySQL E-Commerce Platform

## Project Overview

ShopSphere is a role-based e-commerce platform built with React, Node.js, Express.js and MySQL.

The application supports three workflows:

- **Customers** browse products, manage carts and wishlists, place and track orders, manage addresses and profiles, and submit reviews for eligible purchased products.
- **Sellers** manage their own products and orders, view reports, receive stock and order notifications, and review customer feedback.
- **Administrators** manage customers, sellers, products, categories and orders, and view reports and persisted admin notifications.

## Main Features

### Customer Panel

- Customer registration and login
- Product browsing, search, categories and filters
- Cart and wishlist management
- Address management
- Checkout and order tracking
- Product reviews and 1-5 star ratings
- Profile and password management
- Password reset through an emailed OTP flow

### Seller Panel

- Seller dashboard
- Seller registration status and approved-seller access control
- Product creation, editing, deactivation and reactivation
- Seller order management and order details
- Sales reports with date ranges
- Seller notifications, including stock and order events
- Customer reviews and rating summaries
- Seller profile and password management

### Admin Panel

- Admin dashboard
- Customer account management
- Seller application and status management
- Product and category management
- Order management
- Sales, revenue, product and order reports
- Persisted admin notifications
- Admin profile viewing and password management

## Technology Stack

### Frontend

- React 19
- Vite
- React Router
- Redux Toolkit and React Redux
- TanStack React Query
- Axios
- React Hook Form
- Zod
- Recharts
- Lucide React
- ESLint

### Backend

- Node.js
- Express 5
- MySQL with `mysql2`
- JWT authentication with `jsonwebtoken`
- Password hashing with `bcryptjs`
- `express-validator` and Joi validation
- `express-rate-limit`
- Helmet and CORS
- Nodemailer for password-reset email delivery
- Swagger UI and Swagger JSDoc

### Database

- MySQL
- Relational tables for users, products, categories, carts, wishlists, orders, seller orders, payments, reviews, addresses, notifications, password-reset OTPs, order history and seller commissions

## Project Folder Structure

```text
ShopSphere/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── features/auth/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   │   ├── admin/
│   │   │   ├── customer/
│   │   │   └── seller/
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   ├── customer/
│   │   │   ├── public/
│   │   │   └── seller/
│   │   ├── routes/AppRouter.jsx
│   │   ├── services/
│   │   ├── styles/
│   │   ├── utils/
│   │   └── validators/
│   ├── package.json
│   └── vite.config.js
├── database/
│   ├── schema.sql
│   ├── migrations_create_seller_notifications.sql
│   ├── migrations_create_admin_notifications.sql
│   ├── migrations_replace_password_reset_token_with_otp.sql
│   ├── migrations_allow_repeated_restock_notifications.sql
│   ├── migrations_add_simulated_payment_method.sql
│   └── migrations_add_user_token_version.sql
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── validators/
│   │   ├── app.js
│   │   ├── seedAdmin.js
│   │   └── server.js
│   ├── .env.example
│   ├── package.json
│   └── resetAdminPassword.js
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js with npm
- MySQL Server
- Git
- SMTP credentials if password-reset email delivery is required

### Clone the repository

```bash
git clone https://github.com/sisindrinakka/ShopSphere.git
cd ShopSphere
```

Repository: https://github.com/sisindrinakka/ShopSphere

### Install frontend dependencies

```bash
cd client
npm install
```

### Install backend dependencies

```bash
cd ../server
npm install
```

### Configure environment variables

Create `server/.env` from `server/.env.example` and provide local values for the variable names listed below.

Create `client/.env` and configure the frontend API base URL variable listed below.

Keep both files local. Do not commit credentials, tokens or passwords.

### Set up MySQL

Create the database, then load the current schema:

```bash
mysql -u <DB_USER> -p -e "CREATE DATABASE IF NOT EXISTS shopsphere;"
mysql -u <DB_USER> -p shopsphere < database/schema.sql
```

The current `schema.sql` already contains the tables and columns represented by the checked-in migrations. For a new database, use the schema and do **not** rerun migrations against it.

For an existing database created from an older version of the project, inspect its current schema and apply only the missing migrations, in this dependency order:

1. `database/migrations_create_seller_notifications.sql`
2. `database/migrations_create_admin_notifications.sql`
3. `database/migrations_replace_password_reset_token_with_otp.sql`
4. `database/migrations_allow_repeated_restock_notifications.sql`
5. `database/migrations_add_simulated_payment_method.sql`
6. `database/migrations_add_user_token_version.sql`

The repeated-restock migration depends on the seller notifications table. The simulated-payment migration requires the `payments` table from the base schema. The password-reset migration is an upgrade from the earlier reset-token structure. Apply each migration only once and only when its changes are not already present.
The token-version migration adds the column used to invalidate existing JWTs after a password change or reset.

### Start the backend

```bash
cd server
npm run dev
```

The production-style backend command is:

```bash
npm start
```

### Start the frontend

In another terminal:

```bash
cd client
npm run dev
```

## Environment Variables

### Backend: `server/.env`

| Variable name |
|---|
| `PORT` |
| `DB_HOST` |
| `DB_USER` |
| `DB_PASSWORD` |
| `DB_NAME` |
| `DB_PORT` |
| `JWT_SECRET` |
| `CLIENT_URL` |
| `ADMIN_EMAIL` |
| `ADMIN_PASSWORD` |
| `SMTP_HOST` |
| `SMTP_PORT` |
| `SMTP_SECURE` |
| `SMTP_USER` |
| `SMTP_PASS` |
| `SMTP_FROM` |

### Frontend: `client/.env`

| Variable name |
|---|
| `VITE_API_BASE_URL` |

## API Information

The backend listens on port `5000` by default, or on the value configured by `PORT`.

The frontend API base URL is configured through `VITE_API_BASE_URL`. The local project configuration points it to the backend API prefix:

```text
/api/v1
```

The backend route groups are:

- `/api/v1/auth`
- `/api/v1/admin`
- `/api/v1/seller`
- `/api/v1/products`
- `/api/v1/categories`
- `/api/v1/cart`
- `/api/v1/wishlist`
- `/api/v1/orders`
- `/api/v1/addresses`

Additional backend endpoints include:

- `/health` for the health check
- `/api-docs` for the generated Swagger UI

Protected API requests use a JWT bearer token. Admin and approved-seller endpoints enforce their corresponding authorization checks.

## Payment Information

Online payment is currently **simulated/demo functionality** in the checkout experience. The application does not currently integrate a live Razorpay or Stripe payment gateway, and no real money is charged.

The database contains payment records and payment-method values for the application workflow, but this should not be interpreted as a live payment-provider integration.

## Screenshots

### Customer Homepage

![ShopSphere customer homepage](screenshots/customer-homepage.png)

Customer product discovery and shopping experience.

### Seller Dashboard

![ShopSphere seller dashboard](screenshots/seller-dashboard.png)

Seller overview with product, order and performance information.

### Admin Dashboard

![ShopSphere admin dashboard](screenshots/admin-dashboard.png)

Administrative overview for platform management and reporting.

## Security

- JWT-based authentication protects authenticated routes.
- Role-based authorization separates customer, seller and admin access.
- Approved-seller checks protect seller management workflows.
- Seller data access is derived from the authenticated user and scoped to owned products and orders.
- Passwords are hashed with `bcryptjs`.
- Password-reset OTPs are HMAC-hashed before storage and expire.
- Password changes and resets invalidate previously issued JWTs.
- Login, registration and password-reset endpoints use rate limiting.
- Express Helmet is enabled, and CORS uses the configured client origin.
- SQL access uses parameterized MySQL queries in the application models.
- Bootstrap credentials and other secrets must remain in local environment files and must never be committed.

## Useful Commands

### Frontend

```bash
npm run dev
npm run lint
npm run build
npm run preview
```

### Backend

```bash
npm run dev
npm start
```

## Future Improvements

These are reasonable next steps that are not currently implemented as complete production features:

- Integrate and verify a real payment provider with secure webhook handling.
- Add automated backend and frontend test suites to the existing lint and build checks.
- Add deployment configuration and environment-specific operational documentation.
- Implement and validate a product image-upload workflow if image uploads are needed.
- Add richer product and order search/filter controls where useful.
- Add production observability, backups and operational monitoring before deployment.

## Author

ShopSphere is maintained as a portfolio and resume project.
