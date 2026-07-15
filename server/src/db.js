import Database from 'better-sqlite3'
import { fileURLToPath } from 'url'
import { dirname, join, resolve } from 'path'
import { mkdirSync } from 'fs'
import 'dotenv/config'

const __dirname = dirname(fileURLToPath(import.meta.url))
const serverRoot = resolve(__dirname, '..')

const dbFile = process.env.DB_FILE || 'data/myjewl.db'
const dbPath = resolve(serverRoot, dbFile)

// Ensure the data directory exists before opening the database.
mkdirSync(dirname(dbPath), { recursive: true })

const db = new Database(dbPath)

// Pragmas for integrity + concurrency.
db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

// ---------- Schema ----------
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    name          TEXT    NOT NULL,
    email         TEXT    NOT NULL UNIQUE,
    password_hash TEXT    NOT NULL,
    role          TEXT    NOT NULL DEFAULT 'customer'
                          CHECK (role IN ('customer', 'admin')),
    created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS products (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT    NOT NULL,
    category    TEXT    NOT NULL,
    metal       TEXT,
    gemstone    TEXT,
    weight      TEXT,
    price       REAL    NOT NULL CHECK (price >= 0),
    stock       INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    image       TEXT,
    description TEXT,
    created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS orders (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice_no   TEXT    NOT NULL UNIQUE,
    user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    buyer_name   TEXT    NOT NULL,
    buyer_email  TEXT    NOT NULL,
    ship_address TEXT,
    ship_city    TEXT,
    ship_zip     TEXT,
    ship_phone   TEXT,
    subtotal     REAL    NOT NULL,
    gst          REAL    NOT NULL,
    total        REAL    NOT NULL,
    status       TEXT    NOT NULL DEFAULT 'confirmed'
                         CHECK (status IN ('confirmed', 'shipped', 'delivered', 'cancelled')),
    created_at   TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id   INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
    name       TEXT    NOT NULL,
    price      REAL    NOT NULL,
    qty        INTEGER NOT NULL CHECK (qty > 0)
  );

  CREATE INDEX IF NOT EXISTS idx_orders_user      ON orders(user_id);
  CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
  CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
`)

export default db
