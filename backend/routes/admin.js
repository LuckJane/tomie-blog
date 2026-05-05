const router = require('express').Router()
const { authMiddleware, adminOnly } = require('../middleware/auth')
const pool = require('../config/db')
const { generateToken } = require('../utils/token')
const { comparePassword } = require('../utils/encrypt')

// Admin login
router.post('/login', async (req, res, next) => {
  try {
    const { account, password } = req.body
    const [rows] = await pool.query('SELECT u.*, r.name as role_name FROM user u LEFT JOIN role r ON u.role_id = r.id WHERE u.account = ?', [account])
    if (!rows.length) return res.json({ code: 400, message: '账号不存在' })
    const user = rows[0]
    if (user.role_name !== '管理员') return res.json({ code: 400, message: '非管理员账号' })
    if (!comparePassword(password, user.password)) return res.json({ code: 400, message: '密码错误' })
    const token = generateToken({ id: user.id, role: 'admin' })
    delete user.password
    res.json({ code: 200, message: '登录成功', data: { token, admin: user } })
  } catch (e) { next(e) }
})

// Stats
router.get('/stats', authMiddleware, adminOnly, async (req, res, next) => {
  try {
    const [[{ userCount }]] = await pool.query('SELECT COUNT(*) as userCount FROM user WHERE role_id = 1')
    const [[{ blogCount }]] = await pool.query('SELECT COUNT(*) as blogCount FROM blog')
    const [[{ commentCount }]] = await pool.query('SELECT COUNT(*) as commentCount FROM comment')
    const [[{ pendingCount }]] = await pool.query('SELECT COUNT(*) as pendingCount FROM blog WHERE status = "pending"')
    const [hotCategories] = await pool.query('SELECT c.name, COUNT(b.id) as count FROM category c LEFT JOIN blog b ON c.id = b.category_id GROUP BY c.id ORDER BY count DESC LIMIT 5')
    const [hotTags] = await pool.query('SELECT t.name, COUNT(bt.blog_id) as count FROM tag t LEFT JOIN blog_tag bt ON t.id = bt.tag_id GROUP BY t.id ORDER BY count DESC LIMIT 5')
    res.json({ code: 200, data: { userCount, blogCount, commentCount, pendingCount, hotCategories, hotTags } })
  } catch (e) { next(e) }
})

// Blog management
router.get('/blogs', authMiddleware, adminOnly, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1
    const pageSize = parseInt(req.query.pageSize) || 15
    const offset = (page - 1) * pageSize
    const { search, status } = req.query
    let where = '1=1'
    const params = []
    if (search) { where += ' AND (b.title LIKE ? OR b.content LIKE ?)'; params.push(`%${search}%`, `%${search}%`) }
    if (status) { where += ' AND b.status = ?'; params.push(status) }
    const [[{ total }]] = await pool.query(`SELECT COUNT(*) as total FROM blog b WHERE ${where}`, params)
    const [rows] = await pool.query(
      `SELECT b.*, c.name as category_name, u.nickname as user_name
       FROM blog b LEFT JOIN category c ON b.category_id = c.id LEFT JOIN user u ON b.user_id = u.id
       WHERE ${where} ORDER BY b.created_at DESC LIMIT ? OFFSET ?`, [...params, pageSize, offset])
    for (const blog of rows) {
      blog.category = blog.category_name
      blog.userName = blog.user_name
    }
    res.json({ code: 200, data: { list: rows, total } })
  } catch (e) { next(e) }
})

router.put('/blogs/:id/approve', authMiddleware, adminOnly, async (req, res, next) => {
  try {
    await pool.query('UPDATE blog SET status = "approved" WHERE id = ?', [req.params.id])
    res.json({ code: 200, message: '审核通过' })
  } catch (e) { next(e) }
})

router.put('/blogs/:id/reject', authMiddleware, adminOnly, async (req, res, next) => {
  try {
    await pool.query('UPDATE blog SET status = "rejected" WHERE id = ?', [req.params.id])
    res.json({ code: 200, message: '已驳回' })
  } catch (e) { next(e) }
})

router.delete('/blogs/:id', authMiddleware, adminOnly, async (req, res, next) => {
  try {
    await pool.query('DELETE FROM blog_tag WHERE blog_id = ?', [req.params.id])
    await pool.query('DELETE FROM comment WHERE blog_id = ?', [req.params.id])
    await pool.query('DELETE FROM blog_like WHERE blog_id = ?', [req.params.id])
    await pool.query('DELETE FROM blog WHERE id = ?', [req.params.id])
    res.json({ code: 200, message: '删除成功' })
  } catch (e) { next(e) }
})

// User management
router.get('/users', authMiddleware, adminOnly, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1
    const pageSize = parseInt(req.query.pageSize) || 15
    const offset = (page - 1) * pageSize
    const { search, status } = req.query
    let where = 'u.role_id = 1'
    const params = []
    if (search) { where += ' AND (u.nickname LIKE ? OR u.account LIKE ?)'; params.push(`%${search}%`, `%${search}%`) }
    if (status) { where += ' AND u.status = ?'; params.push(status) }
    const [[{ total }]] = await pool.query(`SELECT COUNT(*) as total FROM user u WHERE ${where}`, params)
    const [rows] = await pool.query(`SELECT u.id, u.account, u.nickname, u.avatar, u.bio, u.status, u.created_at FROM user u WHERE ${where} ORDER BY u.created_at DESC LIMIT ? OFFSET ?`, [...params, pageSize, offset])
    res.json({ code: 200, data: { list: rows, total } })
  } catch (e) { next(e) }
})

router.put('/users/:id/status', authMiddleware, adminOnly, async (req, res, next) => {
  try {
    await pool.query('UPDATE user SET status = ? WHERE id = ?', [req.body.status, req.params.id])
    res.json({ code: 200, message: '操作成功' })
  } catch (e) { next(e) }
})

router.delete('/users/:id', authMiddleware, adminOnly, async (req, res, next) => {
  try {
    await pool.query('DELETE FROM user WHERE id = ? AND role_id = 1', [req.params.id])
    res.json({ code: 200, message: '删除成功' })
  } catch (e) { next(e) }
})

// Comment management
router.get('/comments', authMiddleware, adminOnly, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1
    const pageSize = parseInt(req.query.pageSize) || 15
    const offset = (page - 1) * pageSize
    const { search } = req.query
    let where = '1=1'
    const params = []
    if (search) { where += ' AND c.content LIKE ?'; params.push(`%${search}%`) }
    const [[{ total }]] = await pool.query(`SELECT COUNT(*) as total FROM comment c WHERE ${where}`, params)
    const [rows] = await pool.query(
      `SELECT c.*, u.nickname as user_name, u.avatar as user_avatar
       FROM comment c LEFT JOIN user u ON c.user_id = u.id
       WHERE ${where} ORDER BY c.created_at DESC LIMIT ? OFFSET ?`, [...params, pageSize, offset])
    res.json({ code: 200, data: { list: rows, total } })
  } catch (e) { next(e) }
})

router.delete('/comments/:id', authMiddleware, adminOnly, async (req, res, next) => {
  try {
    const [[c]] = await pool.query('SELECT blog_id FROM comment WHERE id = ?', [req.params.id])
    await pool.query('DELETE FROM comment WHERE id = ?', [req.params.id])
    if (c) await pool.query('UPDATE blog SET comments = comments - 1 WHERE id = ?', [c.blog_id])
    res.json({ code: 200, message: '删除成功' })
  } catch (e) { next(e) }
})

// Category management
router.get('/categories', authMiddleware, adminOnly, async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM category ORDER BY created_at DESC')
    res.json({ code: 200, data: rows })
  } catch (e) { next(e) }
})

router.post('/categories', authMiddleware, adminOnly, async (req, res, next) => {
  try {
    const { name, description } = req.body
    if (!name) return res.json({ code: 400, message: '请填写分类名称' })
    await pool.query('INSERT INTO category (name, description) VALUES (?, ?)', [name, description || ''])
    res.json({ code: 200, message: '新增成功' })
  } catch (e) { next(e) }
})

router.put('/categories/:id', authMiddleware, adminOnly, async (req, res, next) => {
  try {
    const { name, description } = req.body
    await pool.query('UPDATE category SET name = ?, description = ? WHERE id = ?', [name, description || '', req.params.id])
    res.json({ code: 200, message: '编辑成功' })
  } catch (e) { next(e) }
})

router.delete('/categories/:id', authMiddleware, adminOnly, async (req, res, next) => {
  try {
    await pool.query('DELETE FROM category WHERE id = ?', [req.params.id])
    res.json({ code: 200, message: '删除成功' })
  } catch (e) { next(e) }
})

// Tag management
router.get('/tags', authMiddleware, adminOnly, async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM tag ORDER BY created_at DESC')
    res.json({ code: 200, data: rows })
  } catch (e) { next(e) }
})

router.post('/tags', authMiddleware, adminOnly, async (req, res, next) => {
  try {
    const { name } = req.body
    if (!name) return res.json({ code: 400, message: '请填写标签名称' })
    await pool.query('INSERT INTO tag (name) VALUES (?)', [name])
    res.json({ code: 200, message: '新增成功' })
  } catch (e) { next(e) }
})

router.put('/tags/:id', authMiddleware, adminOnly, async (req, res, next) => {
  try {
    await pool.query('UPDATE tag SET name = ? WHERE id = ?', [req.body.name, req.params.id])
    res.json({ code: 200, message: '编辑成功' })
  } catch (e) { next(e) }
})

router.delete('/tags/:id', authMiddleware, adminOnly, async (req, res, next) => {
  try {
    await pool.query('DELETE FROM tag WHERE id = ?', [req.params.id])
    res.json({ code: 200, message: '删除成功' })
  } catch (e) { next(e) }
})

// Config management
router.get('/config', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM site_config ORDER BY id DESC LIMIT 1')
    res.json({ code: 200, data: rows[0] || {} })
  } catch (e) { next(e) }
})

router.put('/config', authMiddleware, adminOnly, async (req, res, next) => {
  try {
    const { title, subtitle, description, rules, contact } = req.body
    const [[existing]] = await pool.query('SELECT id FROM site_config LIMIT 1')
    if (existing) {
      await pool.query('UPDATE site_config SET title = ?, subtitle = ?, description = ?, rules = ?, contact = ?, updated_at = NOW() WHERE id = ?',
        [title, subtitle, description, rules, contact, existing.id])
    } else {
      await pool.query('INSERT INTO site_config (title, subtitle, description, rules, contact) VALUES (?, ?, ?, ?, ?)',
        [title, subtitle, description, rules, contact])
    }
    res.json({ code: 200, message: '保存成功' })
  } catch (e) { next(e) }
})

module.exports = router
