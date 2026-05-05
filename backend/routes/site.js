const router = require('express').Router()
const pool = require('../config/db')

// Get site config
router.get('/site/config', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM site_config ORDER BY id DESC LIMIT 1')
    res.json({ code: 200, data: rows[0] || {} })
  } catch (e) { next(e) }
})

// Get categories
router.get('/site/categories', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM category ORDER BY created_at DESC')
    res.json({ code: 200, data: rows })
  } catch (e) { next(e) }
})

// Get tags
router.get('/site/tags', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM tag ORDER BY created_at DESC')
    res.json({ code: 200, data: rows })
  } catch (e) { next(e) }
})

module.exports = router
