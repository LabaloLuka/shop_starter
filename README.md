# Shop Starter - E-commerce Backend API

A complete Node.js/Express backend for an e-commerce shop with MySQL database.

## Project Structure (MVC Architecture)

```
shop_starter/
├── src/                    # Source code
│   ├── config/            # Configuration files
│   │   ├── app.js        # Application configuration
│   │   ├── database.js   # MySQL connection pool
│   │   └── schema.js     # Database schema initialization
│   ├── controllers/      # Business logic (MVC Controllers)
│   │   ├── ActivityController.js
│   │   ├── AuthController.js
│   │   ├── BannerController.js
│   │   ├── CartController.js
│   │   ├── CategoryController.js
│   │   ├── ConfigController.js
│   │   ├── LabelController.js
│   │   ├── OrderController.js
│   │   ├── ProductController.js
│   │   └── SettingController.js
│   ├── middleware/       # Express middleware
│   │   └── auth.js       # JWT authentication middleware
│   ├── models/           # Data access layer (MVC Models)
│   │   ├── ActivityLog.js
│   │   ├── Banner.js
│   │   ├── Cart.js
│   │   ├── Category.js
│   │   ├── Label.js
│   │   ├── Order.js
│   │   ├── Product.js
│   │   ├── Setting.js
│   │   └── User.js
│   ├── routes/           # Route definitions (MVC Routes)
│   │   ├── admin/        # Admin routes (require authentication)
│   │   │   ├── activity.js
│   │   │   ├── banners.js
│   │   │   ├── categories.js
│   │   │   ├── labels.js
│   │   │   ├── orders.js
│   │   │   ├── products.js
│   │   │   └── settings.js
│   │   ├── auth.js       # Authentication routes
│   │   └── public/       # Public routes (no authentication)
│   │       ├── cart.js
│   │       ├── config.js
│   │       ├── orders.js
│   │       └── products.js
│   ├── util/             # Utility functions
│   │   ├── activityLog.js # Activity logging
│   │   ├── dbHelper.js   # Database query helpers
│   │   ├── errorHandler.js # Error handling middleware
│   │   └── response.js  # Response helpers
│   └── server.js         # Main application entry point
├── docs/                  # Documentation
│   └── schema.sql        # SQL schema file for Navicat/phpMyAdmin
├── .env                   # Environment variables (not in git)
├── .env.example          # Environment variables template
├── package.json          # Node.js dependencies and scripts
└── postman_collection.json # Postman API collection

```

## Features

### Phase 1 - Core
- ✅ Admin authentication (JWT)
- ✅ Product management (CRUD)
- ✅ Label management (CRUD)
- ✅ Product-label assignments

### Phase 2 - Organization
- ✅ Category management (with parent-child support)
- ✅ Product categorization
- ✅ Text search
- ✅ Pagination

### Phase 3 - E-commerce
- ✅ Shopping cart (token-based)
- ✅ Guest checkout
- ✅ Order management
- ✅ Stock management

### Phase 5 - Content Management
- ✅ Banner management
- ✅ Shop settings (key-value store)

### Phase 6 - Monitoring
- ✅ Activity logging for admin actions

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Database Setup

1. Create database in MySQL/XAMPP:
   ```sql
   CREATE DATABASE shop_starter;
   ```

2. Import schema:
   - Option A: Use Navicat/phpMyAdmin to import `docs/schema.sql`
   - Option B: The schema will auto-create on server start (via `schema.js`)

### 3. Environment Variables

Copy `.env.example` to `.env` and update:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=shop_starter
JWT_SECRET=your-secret-key-here
PORT=3000
```

Generate a secure JWT secret:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 4. Start Server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Server runs on `http://localhost:3000`

## API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication
- **POST** `/api/auth/login` - Login and get JWT token
- Include token in header: `Authorization: Bearer <token>`

### Public Endpoints
- **GET** `/api/products` - List products (with filters, search, pagination)
- **GET** `/api/products/:id` - Get single product
- **GET** `/api/config` - Get banners and shop settings
- **POST** `/api/cart` - Create/get cart
- **GET** `/api/cart/:token` - Get cart with items
- **POST** `/api/cart/:token/items` - Add item to cart
- **PUT** `/api/cart/:token/items/:id` - Update cart item
- **DELETE** `/api/cart/:token/items/:id` - Remove cart item
- **POST** `/api/orders` - Create order (checkout)
- **GET** `/api/orders/:id?email=...` - Get order status

### Admin Endpoints (require JWT)
- Products: `/api/admin/products`
- Labels: `/api/admin/labels`
- Categories: `/api/admin/categories`
- Orders: `/api/admin/orders`
- Banners: `/api/admin/banners`
- Settings: `/api/admin/settings`
- Activity Logs: `/api/admin/activity`

## Postman Collection

Import `postman_collection.json` into Postman for easy API testing.

1. Import the collection
2. Create environment with `base_url = http://localhost:3000`
3. Login first to auto-save auth token
4. Test all endpoints

## Database Schema

See `docs/schema.sql` for complete database schema.

Main tables:
- `users` - Admin users
- `products` - Products catalog
- `categories` - Product categories (hierarchical)
- `labels` - Product labels (Sale, New, etc.)
- `product_labels` - Many-to-many relationship
- `carts` - Shopping carts
- `cart_items` - Cart items
- `orders` - Customer orders
- `order_items` - Order line items
- `banners` - Homepage banners
- `shop_settings` - Key-value settings
- `activity_logs` - Admin activity tracking

## Technology Stack

- **Runtime**: Node.js (ES Modules)
- **Framework**: Express.js
- **Database**: MySQL/MariaDB (via mysql2)
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs

## License

ISC

