# MVC Architecture Overview

This project follows a clean MVC (Model-View-Controller) architecture pattern.

## Architecture Layers

### 📁 **config/** - Configuration
- `app.js` - Application configuration (port, JWT secret, etc.)
- `database.js` - MySQL connection pool
- `schema.js` - Database schema initialization

### 📁 **models/** - Data Access Layer
All database operations are encapsulated in model classes:
- `User.js` - User/Admin management
- `Product.js` - Product CRUD and search
- `Category.js` - Category management
- `Label.js` - Label management
- `Cart.js` - Shopping cart operations
- `Order.js` - Order management
- `Banner.js` - Banner management
- `Setting.js` - Shop settings
- `ActivityLog.js` - Activity log queries

### 📁 **controllers/** - Business Logic
Controllers handle request/response and business logic:
- `AuthController.js` - Authentication
- `ProductController.js` - Product operations
- `CategoryController.js` - Category operations
- `LabelController.js` - Label operations
- `CartController.js` - Cart operations
- `OrderController.js` - Order operations
- `BannerController.js` - Banner operations
- `SettingController.js` - Settings operations
- `ConfigController.js` - Public config
- `ActivityController.js` - Activity logs

### 📁 **routes/** - Route Definitions
Routes only define endpoints and map them to controllers:
- `auth.js` - Auth routes
- `admin/*` - Admin routes (with auth middleware)
- `public/*` - Public routes (no auth)

### 📁 **middleware/** - Express Middleware
- `auth.js` - JWT authentication and admin authorization

### 📁 **util/** - Utilities
- `errorHandler.js` - Centralized error handling
- `response.js` - Response helpers
- `dbHelper.js` - Database query helpers
- `activityLog.js` - Activity logging utility

## Request Flow

```
Request → Route → Middleware → Controller → Model → Database
                                    ↓
                              Response Helper
                                    ↓
                              Error Handler
```

## Benefits of This Structure

1. **Separation of Concerns** - Each layer has a single responsibility
2. **Maintainability** - Easy to find and modify code
3. **Testability** - Models and controllers can be tested independently
4. **Scalability** - Easy to add new features following the same pattern
5. **Error Handling** - Centralized error handling with proper error responses
6. **Clean Code** - Controllers are clean, models handle data access

## Adding New Features

1. **Create Model** in `models/` - Add database methods
2. **Create Controller** in `controllers/` - Add business logic
3. **Create/Update Routes** in `routes/` - Map endpoints to controller methods
4. **Update server.js** - Register new routes

