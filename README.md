# KOVA — Full-Stack MERN E-Commerce Platform

A modern, full-featured multi-category e-commerce storefront built with the **MERN stack** (MongoDB, Express.js, React 18 + Vite, Node.js) and Tailwind CSS.

## Features

### Storefront
- Editorial landing page with hero banner, category showcase, featured picks, and new arrivals
- Full catalog page with live search, category/brand/price/rating/stock filters, sorting, and pagination
- Product detail page with image gallery, variant selector, stock status, specs, related products, and customer reviews (with rating distribution & verified-purchase badge)
- Slide-over shopping bag drawer + full cart page with free-shipping progress bar
- Guest cart persisted in `localStorage` and **automatically merged** into MongoDB on sign-in
- Multi-option **mock checkout** (Card, UPI, Cash on Delivery) with server-side price/tax/shipping calculation and atomic stock reservation
- Order confirmation, order history, visual fulfillment tracker, and customer cancellation (with stock restoration)
- Saved wishlist & user profile with saved shipping addresses

### Authentication & Security
- JWT authentication stored in `httpOnly` cookies (`Bearer` header also supported)
- Password hashing with `bcryptjs`
- Role-based access control (`user` / `admin`)
- `helmet`, CORS with credentials, rate limiting on auth endpoints, and escaped regex search

### Admin Studio (`/admin`)
- Overview dashboard with KPI cards (revenue, avg order value, orders, products, users), inventory-by-category chart, low-stock alerts, and recent orders
- Full product CRUD modal (create, edit, delete, variants, featured/new flags)
- Order fulfillment management (filter by status, update processing → packed → shipped → delivered → cancelled with automatic stock restoration on cancel)
- User management with role toggles and customer spend stats

## Demo Accounts

After running the seed script:

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@kova.shop` | `Password123!` |
| **Customer** | `maya@kova.shop` | `Password123!` |

## Getting Started

### 1. Install dependencies
```bash
npm --prefix backend install
npm --prefix frontend install
```

### 2. Configure environment
Copy `backend/.env.example` to `backend/.env` and verify your MongoDB URI (`mongodb://127.0.0.1:27017/kova_ecommerce` by default).

### 3. Seed sample data
Make sure MongoDB is running, then run:
```bash
npm run seed
```

### 4. Start backend & frontend (two terminals)
```bash
# Terminal 1 — Express API (http://localhost:5000)
npm run dev:backend

# Terminal 2 — Vite React App (http://localhost:5173)
npm run dev:frontend
```

## Project Structure

```text
E-commerce/
├── backend/
│   ├── src/
│   │   ├── config/        # MongoDB connection
│   │   ├── controllers/   # Business logic for auth, products, cart, wishlist, orders, reviews, admin
│   │   ├── middleware/    # JWT auth, admin guard, error handler
│   │   ├── models/        # Mongoose schemas (User, Product, Order, Review)
│   │   ├── routes/        # Express REST routers
│   │   ├── seed/          # Database seed script
│   │   └── utils/         # Helpers (ApiError, asyncHandler, token, strings)
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/    # Navbar, Footer, CartDrawer, ProductCard, RatingStars, etc.
│   │   ├── context/       # Auth, Cart, Wishlist, Toast providers
│   │   ├── lib/           # Axios API client & formatters
│   │   └── pages/         # Storefront, Account & Admin Console pages
│   └── vite.config.js
└── package.json
```
