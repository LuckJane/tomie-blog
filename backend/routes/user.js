const router = require('express').Router()
const { authMiddleware } = require('../middleware/auth')
const pool = require('../config/db')
const { hashPassword, comparePassword } = require('../utils/encrypt')
const { generateToken } = require('../utils/token')

// Register
router.post('/register', async (req, res, next) => {
  try {
    const { account, nickname, password } = req.body
    if (!account || !password) return res.json({ code: 400, message: '请填写完整信息' })
    const [existing] = await pool.query('SELECT id FROM user WHERE account = ?', [account])
    if (existing.length) return res.json({ code: 400, message: '账号已存在' })
    const hashed = hashPassword(password)
    await pool.query('INSERT INTO user (account, nickname, password, role_id, status) VALUES (?, ?, ?, 1, "active")',
      [account, nickname || account.split('@')[0], hashed])
    res.json({ code: 200, message: '注册成功' })
  } catch (e) { next(e) }
})

// Login
router.post('/login', async (req, res, next) => {
  try {
    const { account, password } = req.body
    const [rows] = await pool.query('SELECT u.*, r.name as role_name FROM user u LEFT JOIN role r ON u.role_id = r.id WHERE u.account = ?', [account])
    if (!rows.length) return res.json({ code: 400, message: '账号不存在' })
    const user = rows[0]
    if (user.status === 'disabled') return res.json({ code: 400, message: '账号已被禁用' })
    if (!comparePassword(password, user.password)) return res.json({ code: 400, message: '密码错误' })
    const token = generateToken({ id: user.id, role: user.role_name === '管理员' ? 'admin' : 'user' })
    delete user.password
    res.json({ code: 200, message: '登录成功', data: { token, user: { ...user, role: user.role_name === '管理员' ? 'admin' : 'user' } } })
  } catch (e) { next(e) }
})

// Get profile
router.get('/profile', authMiddleware, async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT id, account, nickname, avatar, bio, status, created_at FROM user WHERE id = ?', [req.user.id])
    res.json({ code: 200, data: rows[0] || null })
  } catch (e) { next(e) }
})

// Update profile
router.put('/profile', authMiddleware, async (req, res, next) => {
  try {
    const { nickname, bio, avatar, password } = req.body
    const updates = []
    const values = []
    if (nickname) { updates.push('nickname = ?'); values.push(nickname) }
    if (bio !== undefined) { updates.push('bio = ?'); values.push(bio) }
    if (avatar) { updates.push('avatar = ?'); values.push(avatar) }
    if (password) { updates.push('password = ?'); values.push(hashPassword(password)) }
    if (updates.length) {
      values.push(req.user.id)
      await pool.query(`UPDATE user SET ${updates.join(', ')} WHERE id = ?`, values)
    }
    res.json({ code: 200, message: '修改成功' })
  } catch (e) { next(e) }
})

// Get user by id
router.get('/:id', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT id, account, nickname, avatar, bio, created_at FROM user WHERE id = ?', [req.params.id])
    if (!rows.length) return res.json({ code: 404, message: '用户不存在' })
    const user = rows[0]
    const [[blogCount]] = await pool.query('SELECT COUNT(*) as count FROM blog WHERE user_id = ? AND status = "approved"', [user.id])
    const [[followingCount]] = await pool.query('SELECT COUNT(*) as count FROM follow WHERE follower_id = ?', [user.id])
    const [[followerCount]] = await pool.query('SELECT COUNT(*) as count FROM follow WHERE followed_id = ?', [user.id])
    let isFollowed = false
    if (req.user) {
      const [[f]] = await pool.query('SELECT id FROM follow WHERE follower_id = ? AND followed_id = ?', [req.user.id, user.id])
      isFollowed = !!f
    }
    res.json({ code: 200, data: { ...user, blogCount: blogCount.count, followingCount: followingCount.count, followerCount: followerCount.count, isFollowed } })
  } catch (e) { next(e) }
})

// Get user blogs
router.get('/:id/blogs', async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1
    const pageSize = parseInt(req.query.pageSize) || 10
    const offset = (page - 1) * pageSize
    const [[{ total }]] = await pool.query('SELECT COUNT(*) as total FROM blog WHERE user_id = ? AND status = "approved"', [req.params.id])
    const [rows] = await pool.query('SELECT b.*, c.name as category FROM blog b LEFT JOIN category c ON b.category_id = c.id WHERE b.user_id = ? AND b.status = "approved" ORDER BY b.created_at DESC LIMIT ? OFFSET ?', [req.params.id, pageSize, offset])
    for (const blog of rows) {
      const [tags] = await pool.query('SELECT t.* FROM tag t JOIN blog_tag bt ON t.id = bt.tag_id WHERE bt.blog_id = ?', [blog.id])
      blog.tags = tags
    }
    res.json({ code: 200, data: { list: rows, total } })
  } catch (e) { next(e) }
})

// Follow / Unfollow
router.post('/:id/follow', authMiddleware, async (req, res, next) => {
  try {
    if (parseInt(req.params.id) === req.user.id) return res.json({ code: 400, message: '不能关注自己' })
    const [[existing]] = await pool.query('SELECT id FROM follow WHERE follower_id = ? AND followed_id = ?', [req.user.id, req.params.id])
    if (existing) {
      await pool.query('DELETE FROM follow WHERE id = ?', [existing.id])
      res.json({ code: 200, message: '取消关注' })
    } else {
      await pool.query('INSERT INTO follow (follower_id, followed_id) VALUES (?, ?)', [req.user.id, req.params.id])
      res.json({ code: 200, message: '关注成功' })
    }
  } catch (e) { next(e) }
})

// Get following / followers
router.get('/:id/following', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT u.id, u.nickname, u.avatar, u.bio FROM user u JOIN follow f ON u.id = f.followed_id WHERE f.follower_id = ?', [req.params.id])
    res.json({ code: 200, data: rows })
  } catch (e) { next(e) }
})

router.get('/:id/followers', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT u.id, u.nickname, u.avatar, u.bio FROM user u JOIN follow f ON u.id = f.follower_id WHERE f.followed_id = ?', [req.params.id])
    res.json({ code: 200, data: rows })
  } catch (e) { next(e) }
})

// Current user shortcuts
router.get('/me/blogs', authMiddleware, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1
    const pageSize = parseInt(req.query.pageSize) || 10
    const offset = (page - 1) * pageSize
    const [[{ total }]] = await pool.query('SELECT COUNT(*) as total FROM blog WHERE user_id = ?', [req.user.id])
    const [rows] = await pool.query('SELECT b.*, c.name as category FROM blog b LEFT JOIN category c ON b.category_id = c.id WHERE b.user_id = ? ORDER BY b.created_at DESC LIMIT ? OFFSET ?', [req.user.id, pageSize, offset])
    for (const blog of rows) {
      const [tags] = await pool.query('SELECT t.* FROM tag t JOIN blog_tag bt ON t.id = bt.tag_id WHERE bt.blog_id = ?', [blog.id])
      blog.tags = tags
    }
    res.json({ code: 200, data: { list: rows, total } })
  } catch (e) { next(e) }
})

router.get('/me/following', authMiddleware, async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT u.id, u.nickname, u.avatar, u.bio FROM user u JOIN follow f ON u.id = f.followed_id WHERE f.follower_id = ?', [req.user.id])
    res.json({ code: 200, data: rows })
  } catch (e) { next(e) }
})

router.get('/me/followers', authMiddleware, async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT u.id, u.nickname, u.avatar, u.bio FROM user u JOIN follow f ON u.id = f.follower_id WHERE f.followed_id = ?', [req.user.id])
    res.json({ code: 200, data: rows })
  } catch (e) { next(e) }
})

router.get('/me/interactions', authMiddleware, async (req, res, next) => {
  try {
    const [myComments] = await pool.query('SELECT * FROM comment WHERE user_id = ? ORDER BY created_at DESC LIMIT 50', [req.user.id])
    const [receivedComments] = await pool.query('SELECT c.*, u.nickname as user_name, u.avatar as user_avatar FROM comment c JOIN blog b ON c.blog_id = b.id JOIN user u ON c.user_id = u.id WHERE b.user_id = ? AND c.user_id != ? ORDER BY c.created_at DESC LIMIT 50', [req.user.id, req.user.id])
    const [receivedLikes] = await pool.query('SELECT l.*, u.nickname as user_name, u.avatar as user_avatar, b.title as blog_title FROM blog_like l JOIN blog b ON l.blog_id = b.id JOIN user u ON l.user_id = u.id WHERE b.user_id = ? AND l.user_id != ? ORDER BY l.created_at DESC LIMIT 50', [req.user.id, req.user.id])
    res.json({ code: 200, data: { myComments, receivedComments, receivedLikes } })
  } catch (e) { next(e) }
})

// Forgot password
router.post('/forgot-password/send-code', async (req, res, next) => {
  try {
    // In production, send email/SMS with code
    res.json({ code: 200, message: '验证码已发送' })
  } catch (e) { next(e) }
})

router.post('/forgot-password/reset', async (req, res, next) => {
  try {
    const { account, newPassword } = req.body
    if (!account || !newPassword) return res.json({ code: 400, message: '请填写完整信息' })
    const hashed = hashPassword(newPassword)
    await pool.query('UPDATE user SET password = ? WHERE account = ?', [hashed, account])
    res.json({ code: 200, message: '密码重置成功' })
  } catch (e) { next(e) }
})

module.exports = router
