# 💎 Ruby Jewels — Jewelry Management System

A React + Vite jewelry storefront with a bold crimson theme. Browse freely, sign in to
purchase, and manage inventory as an admin.

## Features

- **Public catalog** — anyone can browse, search, filter and view jewelry without an account.
- **Customer accounts** — register / sign in. Login is required only to **purchase** (checkout).
- **Admin management** — add new pieces with their current price, stock, gemstone, metal and
  image; edit and delete existing items. Stock auto-decrements on each order.
- **Cart & checkout** — add to bag, adjust quantity, place an order (demo, no real payment).
- **Order history** — signed-in users get an **Orders** page listing current and past orders
  with status, totals, and a re-printable invoice for each. Admins see every customer's orders.
- **Real backend** — an Express + SQLite API ([`server/`](server/)) stores users, products and
  orders. Auth uses JWT; prices and stock are authoritative on the server. The cart stays
  client-side. See [server/README.md](server/README.md) for the API reference.

## Getting started

This app has **two parts** — run both. Open two terminals:

**1. Backend API** (port 4000)

```bash
cd server
npm install
npm start          # creates + seeds the SQLite DB on first run
```

**2. Frontend** (port 5173)

```bash
npm install
npm run dev
```

Then open the URL Vite prints (default http://localhost:5173). The frontend reads the API
base URL from [`.env`](.env) (`VITE_API_URL`, defaults to `http://localhost:4000/api`).

## Demo accounts

| Role     | Email               | Password |
| -------- | ------------------- | -------- |
| Customer | user@myjewl.com     | user123  |
| Admin    | admin@myjewl.com    | admin123 |

Sign in as the admin to reach the **Manage** page and add items with their prices.
Sign in as the customer (or register your own) to buy — every purchase generates a
printable **myjewl.com tax invoice** on the confirmation screen.

## How the access rules work

| Action                     | Login required? |
| -------------------------- | --------------- |
| View / search the catalog  | No              |
| View product details       | No              |
| Add to cart                | No              |
| **Checkout / purchase**    | **Yes**         |
| **Order history**          | **Yes**         |
| **Admin inventory**        | **Yes (admin)** |

## Tech

**Frontend**
- React 18 + React Router 6, Vite build tooling
- Context API for auth + store state, talking to the API via `fetch` ([src/api.js](src/api.js))
- JWT stored in `localStorage`; pure CSS crimson theme (no UI framework)

**Backend** ([server/](server/))
- Express + SQLite (better-sqlite3), JWT auth, bcrypt password hashing
- Tables: `users`, `products`, `orders`, `order_items` (foreign keys enforced)

## Project structure

```
src/
  components/   Navbar, Footer, ProductCard
  context/      AuthContext, StoreContext
  data/         seedProducts (initial catalog)
  pages/        Home, ProductDetail, Login, Register, Cart, Checkout, Admin
  styles/       index.css (theme)
  utils/        format.js
```
