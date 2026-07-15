import db from './db.js'
import { hashPassword } from './auth.js'
import { SEED_USERS, SEED_PRODUCTS } from './seedData.js'

// Idempotent seeding: inserts demo users + catalog only if they don't already exist.
const insertUser = db.prepare(
  `INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)`
)
const userExists = db.prepare(`SELECT 1 FROM users WHERE email = ?`)

let usersAdded = 0
for (const u of SEED_USERS) {
  if (!userExists.get(u.email)) {
    insertUser.run(u.name, u.email, hashPassword(u.password), u.role)
    usersAdded++
  }
}

const insertProduct = db.prepare(
  `INSERT INTO products (name, category, metal, gemstone, weight, price, stock, image, description)
   VALUES (@name, @category, @metal, @gemstone, @weight, @price, @stock, @image, @description)`
)
const productCount = db.prepare(`SELECT COUNT(*) AS n FROM products`).get().n

let productsAdded = 0
if (productCount === 0) {
  const insertMany = db.transaction((items) => {
    for (const p of items) {
      insertProduct.run(p)
      productsAdded++
    }
  })
  insertMany(SEED_PRODUCTS)
}

console.log(
  `Seed complete — users added: ${usersAdded}, products added: ${productsAdded}`
)
console.log('Demo logins:')
console.log('  admin@myjewl.com / admin123  (admin)')
console.log('  user@myjewl.com  / user123   (customer)')
