import app from './app.js'
import './db.js'
import 'dotenv/config'

// Ensure demo data exists on first boot.
import './seed.js'

const PORT = process.env.PORT || 4000

app.listen(PORT, () => {
  console.log(`\n  myjewl API running → http://localhost:${PORT}`)
  console.log(`  Health check       → http://localhost:${PORT}/api/health\n`)
})
