import mysql from 'mysql2/promise'

// Connection pool for better performance
// Production-ready configuration with environment variables
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'gocart',
  waitForConnections: true,
  connectionLimit: process.env.NODE_ENV === 'production' ? 20 : 10, // Higher limit for production
  queueLimit: 0,
  acquireTimeout: 60000,
  timeout: 60000,
  reconnect: true,
  charset: 'utf8mb4',
  // SSL configuration for production (if required by Hostinger)
  ssl: process.env.DB_SSL === 'true' ? {
    rejectUnauthorized: false
  } : false
})

// Test connection
pool.getConnection()
  .then(connection => {
    console.log('✅ MySQL connected successfully')
    connection.release()
  })
  .catch(err => {
    console.error('❌ MySQL connection failed:', err.message)
  })

export default pool