import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import dotenv from 'dotenv'
import adminRoutes from './routes/admin.routes.js'

dotenv.config()

const app = express()
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:5173,http://localhost:5174'
const allowedOrigins = FRONTEND_ORIGIN.split(',').map(o => o.trim()).filter(Boolean)

app.use(helmet({
  contentSecurityPolicy: false,
}))
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin) || process.env.VERCEL) {
      cb(null, true)
    } else {
      cb(null, false)
    }
  },
  credentials: true,
}))

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
})
app.use(limiter)
app.use(express.json())

app.get('/api/v1/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), service: 'aquapulse-backend' })
})

app.use('/api/v1/admin', adminRoutes)

app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' })
})

export default app
