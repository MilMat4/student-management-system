import cors from 'cors'
import express from 'express'
import apiRoutes from './routes/apiRoutes.js'

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173').split(',')
const app = express()

app.use(cors({ origin: allowedOrigins }))
app.use(express.json({ limit: '1mb' }))
app.use('/api', apiRoutes)
app.use((req, res) => res.status(404).json({ message: 'API route not found.' }))
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error)
  let status = error.status || 500
  let message = status === 500 ? 'Unexpected server error.' : error.message

  if (error.code === 'ER_DUP_ENTRY') {
    status = 409
    message = req.originalUrl.startsWith('/api/enrollments')
      ? 'This student is already enrolled in that course.'
      : 'A record with the same unique value already exists.'
  } else if (error.code === 'ER_NO_REFERENCED_ROW_2') {
    status = 400
    message = 'The selected student, course, or department does not exist.'
  } else if (error.code === 'ER_ROW_IS_REFERENCED_2') {
    status = 409
    message = 'This record cannot be deleted while related records still exist.'
  }

  console.error(`[api] ${req.method} ${req.originalUrl}: ${error.message}`)
  res.status(status).json({ message })
})

export default app
