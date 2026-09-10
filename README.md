# 🛍️ NovaCart — Full-Stack MERN E-Commerce Web Application

**NovaCart** is a complete, production-grade, portfolio-ready MERN stack e-commerce web application featuring a customer-facing luxury and tech storefront, role-based JWT authentication, a same-page animated product detail experience, persistent cart & checkout workflows, and a full-featured Admin Management Dashboard.

---

## 🚀 Key Features

### 🛒 Customer Experience
- **Mobile-First Responsive Navbar**: Brand branding, category navigation, wishlist counter, cart indicator with live badge, user avatar/role dropdown, and an animated mobile menu.
- **Dynamic Homepage**:
  - Hero section with prominent Call to Action & key metrics.
  - Featured Categories grid with quick shop filtering.
  - Featured Products fetched dynamically from MongoDB.
  - Promotional discount banner ("Upgrade Your Everyday").
  - "Why Choose Us" trust pillars & newsletter subscription.
- **Shop Catalog & Filter Engine**:
  - Live search across product names, descriptions, categories, and brands.
  - Multi-attribute filtering: Category, Price Range Slider, Customer Rating (4★+), and In-Stock toggle.
  - Sorting: Newest, Price (Low to High), Price (High to Low), Highest Rated, Most Popular.
- **✨ Same-Page Animated Product Detail Modal**:
  - **No full-page redirects!** Clicking any product opens an interactive modal.
  - Image gallery with clickable thumbnail selector.
  - Structured key-value technical specifications table.
  - Verified customer reviews list & interactive review submission form.
  - Stock indicator, quantity selector, "Add to Cart", "Buy Now", and Wishlist toggle.
- **Interactive Shopping Cart & Slide-Over Drawer**:
  - Slide-over drawer with item quantities, price breakdown (Subtotal, 10% volume discount on $300+, Free shipping on $150+, Total), and instant checkout navigation.
- **Secure Checkout & Order Placement**:
  - Shipping destination form with field validation.
  - Payment method options: Cash on Delivery (COD) & Demo Online Payment.
  - Deducts product stock and increments sold counters upon order confirmation.
- **Order History & Invoice Inspection**:
  - "My Orders" dashboard with status badges (`Pending`, `Confirmed`, `Processing`, `Shipped`, `Delivered`, `Cancelled`).
  - Animated Order Detail Modal displaying ordered items, pricing summary, and delivery address.
- **Persistent Wishlist**:
  - Save favorite items and move directly to cart in 1 click.

---

### 🛡️ Administrative Dashboard (`/admin`)
- **Executive Analytics**:
  - Metrics cards: Total Gross Revenue, Total Orders, Active Products, and Registered Users.
  - Real-time Low Stock Alerts ($\le$ 5 units).
  - Recent orders log.
- **Product Inventory Management (Full CRUD)**:
  - Table of all products with image preview, stock status, rating, and publish state.
  - **Add Product Form**: Supports multiple image URLs, structured specifications (`Key: Value`), discount %, brand, stock, and featured flag.
  - **Edit Product Modal**: Live modifications saved to MongoDB.
  - **Custom Animated Delete Confirmation Modal**.
- **Order Processing & Fulfillment**:
  - Filter orders by status (`All`, `Confirmed`, `Processing`, `Shipped`, `Delivered`, `Cancelled`).
  - Direct dropdown fulfillment status and payment status updaters.
  - Full order inspection modal.
- **User Management & Access Control**:
  - List all registered users with order counts.
  - 1-Click Role Toggle (`USER` $\leftrightarrow$ `ADMIN`).
  - Account Active/Inactive toggle.
  - Protected against accidental deletion of the last admin.
- **Category Management**:
  - Full CRUD operations for store categories.
- **1-Click Database Reseeder**:
  - Built-in button to reseed realistic sample products and test orders.

---

## 🔐 Demo Credentials

For fast academic evaluation, the login page includes **1-Click Demo Fill Buttons**:

| Role | Email | Password | Access Level |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@novacart.com` | `password123` | Full Admin Dashboard & Customer Store |
| **Customer** | `user@novacart.com` | `password123` | Storefront, Wishlist, Orders, Profile |

---

## 🛠️ Technology Stack

- **Frontend**: React.js (Vite), Tailwind CSS & Custom Design System Tokens, Context API (`AuthContext`, `CartContext`, `WishlistContext`, `ToastContext`), Lucide-style SVG Icons.
- **Backend**: Node.js, Express.js REST API, JSON Web Tokens (JWT), bcryptjs password hashing, CORS, dotenv.
- **Database**: MongoDB & Mongoose ODM (Atlas & Local compatible).

---

## 📁 Project Structure

```
E-commerce Store/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── middleware/
│   │   ├── authMiddleware.js     # JWT & Admin role verification
│   │   └── errorHandler.js       # Centralized error handler
│   ├── models/
│   │   ├── User.js               # User schema & password hashing
│   │   ├── Category.js           # Category schema
│   │   ├── Product.js            # Product schema with specs & reviews
│   │   └── Order.js              # Order schema & line items
│   ├── routes/
│   │   ├── authRoutes.js         # /api/auth (register, login, me, profile)
│   │   ├── productRoutes.js      # /api/products (CRUD, filters, reviews)
│   │   ├── categoryRoutes.js     # /api/categories (CRUD)
│   │   ├── orderRoutes.js        # /api/orders (create, my orders, admin)
│   │   └── adminRoutes.js        # /api/admin (stats, users)
│   ├── seed.js                   # Realistic database seeder
│   ├── server.js                 # Express server entry point
│   ├── package.json
│   ├── .env
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx        # Responsive navigation & user dropdown
│   │   │   ├── Footer.jsx        # Footer & newsletter
│   │   │   ├── ProductCard.jsx   # Product card with same-page modal trigger
│   │   │   ├── ProductDetailModal.jsx # Same-page product overlay
│   │   │   ├── CartDrawer.jsx    # Slide-over shopping cart drawer
│   │   │   ├── DeleteConfirmModal.jsx # Animated confirmation modal
│   │   │   ├── SkeletonLoader.jsx # Skeletons for cards & tables
│   │   │   └── Icons.jsx         # SVG Icons
│   │   ├── context/
│   │   │   ├── AuthContext.jsx   # Authentication & session
│   │   │   ├── CartContext.jsx   # Shopping cart state & totals
│   │   │   ├── WishlistContext.jsx # Wishlist toggle
│   │   │   └── ToastContext.jsx  # Notification toasts
│   │   ├── pages/
│   │   │   ├── HomePage.jsx      # Hero, categories, products, banner
│   │   │   ├── ShopPage.jsx      # Catalog with search & sidebar filters
│   │   │   ├── CategoriesPage.jsx # Category browse
│   │   │   ├── AboutPage.jsx     # About story
│   │   │   ├── LoginPage.jsx     # Login with 1-click demo fill
│   │   │   ├── RegisterPage.jsx  # User registration
│   │   │   ├── ProfilePage.jsx   # Account settings
│   │   │   ├── OrdersPage.jsx    # Purchase history & order modal
│   │   │   ├── WishlistPage.jsx  # Saved products
│   │   │   ├── CheckoutPage.jsx  # Shipping & order finalization
│   │   │   ├── UnauthorizedPage.jsx # 403 Forbidden screen
│   │   │   ├── NotFoundPage.jsx  # 404 screen
│   │   │   └── admin/
│   │   │       └── AdminLayout.jsx # Admin dashboard & sub-tabs
│   │   ├── services/
│   │   │   └── api.js            # API client with JWT headers
│   │   ├── App.jsx               # Main router & provider setup
│   │   ├── App.css               # Design system & responsive styles
│   │   └── main.jsx
│   └── package.json
│
└── README.md
```

---

## ⚡ Installation & Setup Instructions

### 1. Prerequisites
- **Node.js** (v18 or higher)
- **MongoDB** (Local MongoDB instance or MongoDB Atlas connection string)

### 2. Configure Backend
In the `backend` folder:
```bash
cd backend
npm install
```
Review the `backend/.env` file:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/novacart_db
JWT_SECRET=novacart_super_secret_jwt_key_2026_production
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:5173
```

### 3. Seed Realistic Database
Populate demo users, 12+ products with specifications, categories, and sample orders:
```bash
npm run seed
```

### 4. Start the Backend Server
```bash
npm run dev
# Server will listen on http://localhost:5000
```

### 5. Start the Frontend Application
In a second terminal window:
```bash
cd frontend
npm install
npm run dev
# Frontend will launch on http://localhost:5173
```

Open `http://localhost:5173` in your browser.

---

## 📡 REST API Reference

### Authentication (`/api/auth`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register new user account | Public |
| `POST` | `/api/auth/login` | Authenticate user & get JWT | Public |
| `GET` | `/api/auth/me` | Retrieve current authenticated user | Private |
| `PUT` | `/api/auth/profile` | Update user name, email, avatar, or password | Private |

### Products (`/api/products`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/products` | Fetch filtered & sorted products | Public |
| `GET` | `/api/products/featured` | Fetch top rated featured products | Public |
| `GET` | `/api/products/:id` | Fetch single product by ID or slug | Public |
| `POST` | `/api/products` | Create product (with specs & multi-images) | Admin |
| `PUT` | `/api/products/:id` | Update existing product | Admin |
| `DELETE` | `/api/products/:id` | Delete product from database | Admin |
| `POST` | `/api/products/:id/reviews` | Submit product review & rating (1-5) | Private |

### Categories (`/api/categories`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/categories` | Retrieve all active categories | Public |
| `POST` | `/api/categories` | Add a new category | Admin |
| `PUT` | `/api/categories/:id` | Update category details | Admin |
| `DELETE` | `/api/categories/:id` | Delete category | Admin |

### Orders (`/api/orders`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/orders` | Place order (deducts stock) | Private |
| `GET` | `/api/orders/my` | Get current user's purchase history | Private |
| `GET` | `/api/orders/:id` | Get order details | Private (Owner/Admin) |
| `GET` | `/api/orders` | Get all orders across the store | Admin |
| `PUT` | `/api/orders/:id/status` | Update fulfillment & payment status | Admin |

### Admin (`/api/admin`)
| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/stats` | Retrieve revenue, orders, inventory & alerts | Admin |
| `GET` | `/api/admin/users` | List all users and order counts | Admin |
| `PUT` | `/api/admin/users/:id` | Update user role (`USER`/`ADMIN`) or active state | Admin |
| `DELETE` | `/api/admin/users/:id` | Delete user account safely | Admin |

---

## 🧪 Comprehensive Verification Checklist

- [x] **Registration & Login**: Hashed passwords with bcrypt, JWT token issued, auto-redirect based on role.
- [x] **Role Protection**: Regular users are redirected from `/admin` to `/unauthorized` with 403 status.
- [x] **Product Detail UX**: Same-page animated modal opens with multi-image selector, structured specifications, reviews, and quantity selector.
- [x] **Shopping Cart**: Real-time quantity adjustments, discount calculations, subtotal & shipping fees, persisted in localStorage.
- [x] **Checkout & Orders**: Full shipping form, COD/Demo Card methods, real MongoDB order creation with product stock deduction.
- [x] **Admin Dashboard**: Revenue statistics, sales breakdown, product CRUD with multi-images and specifications, order status updater, and user management.
- [x] **Responsive Layout**: Fluid layout on Mobile (< 480px), Tablet (768px), and Desktop (1024px+).

---
© 2026 NovaCart Technologies Inc. All rights reserved.
