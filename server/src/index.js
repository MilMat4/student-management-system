import 'dotenv/config'
import app from './app.js'
import { checkConnection, pool } from './models/database.js'

const port = Number(process.env.PORT || 3001)

async function startServer() {
  try {
    await checkConnection()
  } catch (error) {
    console.error(`[api] MySQL connection or schema check failed: ${error.message}`)
    await pool.end()
    process.exitCode = 1
    return
  }

  console.info(`[api] Connected to ${process.env.DB_NAME || 'student_management'}; existing schema validated.`)
  const server = app.listen(port, '127.0.0.1', () => console.info(`[api] Listening on http://127.0.0.1:${port}`))
  server.on('error', async (error) => {
    const message = error.code === 'EADDRINUSE' ? `Port ${port} is already in use.` : error.message
    console.error(`[api] Could not listen on 127.0.0.1:${port}: ${message}`)
    await pool.end()
    process.exitCode = 1
  })
}

startServer()
