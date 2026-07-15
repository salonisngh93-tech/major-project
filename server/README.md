# myjewl.com — Backend API

Express + SQLite (better-sqlite3) REST API for the Ruby Jewels / myjewl.com store.
Handles authentication, the product catalog, and orders/invoices.

## Setup

```bash
cd server
cp .env.example .env      # adjust secrets if you like
npm install
npm start                 # http://localhost:4000
```

On first boot the database file (`data/myjewl.db`) is created, tables are migrated,
and demo data is seeded automatically. Re-seed manually any time with `npm run seed`.

### Demo logins

| Role     | Email             | Password |
| -------- | ----------------- | -------- |
| Admin    | admin@myjewl.com  | admin123 |
| Customer | user@myjewl.com   | user123  |

## Database schema

| Table         | Key columns                                                                 |
| ------------- | --------------------------------------------------------------------------- |
| `users`       | id, name, email (unique), password_hash, role (`customer`/`admin`)          |
| `products`    | id, name, category, metal, gemstone, weight, price, stock, image, description |
| `orders`      | id, invoice_no (unique), user_id → users, buyer/shipping fields, subtotal, gst, total, status |
| `order_items` | id, order_id → orders, product_id → products, name, price, qty              |

Foreign keys are enforced; orders cascade-delete their items; deleting a product
sets `order_items.product_id` to NULL (historical orders keep the item name/price).

## API

Auth uses a Bearer JWT: send `Authorization: Bearer <token>` on protected routes.

### Auth
| Method | Path                | Access | Body / Notes |
| ------ | ------------------- | ------ | ------------ |
| POST   | `/api/auth/register`| public | `{ name, email, password }` → `{ token, user }` |
| POST   | `/api/auth/login`   | public | `{ email, password }` → `{ token, user }` |
| GET    | `/api/auth/me`      | auth   | → `{ user }` |

### Products
| Method | Path                 | Access | Notes |
| ------ | -------------------- | ------ | ----- |
| GET    | `/api/products`      | public | `?category=Rings&q=ruby` |
| GET    | `/api/products/:id`  | public | |
| POST   | `/api/products`      | admin  | create item |
| PUT    | `/api/products/:id`  | admin  | update item |
| DELETE | `/api/products/:id`  | admin  | delete item |

### Orders
| Method | Path                | Access | Notes |
| ------ | ------------------- | ------ | ----- |
| POST   | `/api/orders`       | auth   | `{ items: [{ productId, qty }], shipping: {...} }` → full order + invoice |
| GET    | `/api/orders`       | auth   | customer: own orders; admin: all |
| GET    | `/api/orders/:id`   | auth   | owner or admin |

Order placement is transactional: prices come from the DB (not the client),
stock is validated and decremented, GST @ 3% is computed, and a sequential
`INV-000123` invoice number is assigned.

## Tech

- Express 4, better-sqlite3 (synchronous, WAL mode, FK enforcement)
- JWT auth (`jsonwebtoken`) + password hashing (`bcryptjs`)
- ES modules, `.env` config via `dotenv`
