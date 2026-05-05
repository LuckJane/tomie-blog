const express = require('express')
const cors = require('cors')
const path = require('path')
require('dotenv').config()

const config = require('./config/config')
const errorHandler = require('./middleware/errorHandler')

const app = express()

// Middleware
app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// Routes
app.use('/api/user', require('./routes/user'))
app.use('/api/admin', require('./routes/admin'))
app.use('/api', require('./routes/site'))
app.use('/api', require('./routes/blog'))
app.use('/api', require('./routes/comment'))
app.use('/api/upload', require('./routes/upload'))

// Error handler
app.use(errorHandler)

const PORT = config.port
app.listen(PORT, () => {
  console.log(`Tomie Blog API running on port ${PORT}`)
})
