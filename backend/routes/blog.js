const router = require('express').Router()
const { authMiddleware, optionalAuth } = require('../middleware/auth')
const pool = require('../config/db')

// Get blog list (public)
router.get('/blogs', optionalAuth, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1
    const pageSize = parseInt(req.query.pageSize) || 10
    const offset = (page - 1) * pageSize
    const { search, categoryId, tagId, sort, userId, limit } = req.query

    let where = 'b.status = "approved"'
    const params = []

    if (search) { where += ' AND (b.title LIKE ? OR b.content LIKE ?)'; params.push(`%${search}%`, `%${search}%`) }
    if (categoryId) { where += ' AND b.category_id = ?'; params.push(categoryId) }
    if (tagId) { where += ' AND EXISTS (SELECT 1 FROM blog_tag bt WHERE bt.blog_id = b.id AND bt.tag_id = ?)'; params.push(tagId) }
    if (userId) { where += ' AND b.user_id = ?'; params.push(userId) }

    const orderBy = sort === 'hot' ? 'b.likes DESC, b.created_at DESC' : sort === 'featured' ? 'b.likes DESC' : 'b.created_at DESC'
    const limitClause = limit ? `LIMIT ${parseInt(limit)}` : `LIMIT ${pageSize} OFFSET ${offset}`

    const [[{ total }]] = await pool.query(`SELECT COUNT(*) as total FROM blog b WHERE ${where}`, params)
    const [rows] = await pool.query(
      `SELECT b.*, c.name as category_name, u.nickname as user_name, u.avatar as user_avatar
       FROM blog b
       LEFT JOIN category c ON b.category_id = c.id
       LEFT JOIN user u ON b.user_id = u.id
       WHERE ${where}
       ORDER BY ${orderBy}
       ${limitClause}`, params
    )

    for (const blog of rows) {
      const [tags] = await pool.query('SELECT t.id, t.name FROM tag t JOIN blog_tag bt ON t.id = bt.tag_id WHERE bt.blog_id = ?', [blog.id])
      blog.tags = tags
      blog.category = blog.category_name
      blog.userName = blog.user_name
      blog.userAvatar = blog.user_avatar
    }

    res.json({ code: 200, data: { list: rows, total } })
  } catch (e) { next(e) }
})

// Get blog detail
router.get('/blog/:id', optionalAuth, async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT b.*, c.name as category_name, u.nickname as user_name, u.avatar as user_avatar, u.bio as user_bio
       FROM blog b
       LEFT JOIN category c ON b.category_id = c.id
       LEFT JOIN user u ON b.user_id = u.id
       WHERE b.id = ?`, [req.params.id]
    )
    if (!rows.length) return res.json({ code: 404, message: '博客不存在' })
    const blog = rows[0]
    blog.category = blog.category_name
    blog.userName = blog.user_name
    blog.userAvatar = blog.user_avatar
    blog.userBio = blog.user_bio

    const [tags] = await pool.query('SELECT t.id, t.name FROM tag t JOIN blog_tag bt ON t.id = bt.tag_id WHERE bt.blog_id = ?', [blog.id])
    blog.tags = tags

    // Check like/follow status
    if (req.user) {
      const [[like]] = await pool.query('SELECT id FROM blog_like WHERE user_id = ? AND blog_id = ?', [req.user.id, blog.id])
      blog.isLiked = !!like
      const [[follow]] = await pool.query('SELECT id FROM follow WHERE follower_id = ? AND followed_id = ?', [req.user.id, blog.user_id])
      blog.isFollowed = !!follow
    }

    res.json({ code: 200, data: blog })
  } catch (e) { next(e) }
})

// Create blog
router.post('/blog', authMiddleware, async (req, res, next) => {
  try {
    const { title, content, categoryId, tags, cover } = req.body
    if (!title || !content) return res.json({ code: 400, message: '请填写标题和内容' })
    const [result] = await pool.query('INSERT INTO blog (title, content, category_id, cover, user_id, status) VALUES (?, ?, ?, ?, ?, "pending")',
      [title, content, categoryId || null, cover || null, req.user.id])
    const blogId = result.insertId
    if (tags) {
      const tagNames = tags.split(',').map(t => t.trim()).filter(Boolean)
      for (const name of tagNames) {
        let [[tag]] = await pool.query('SELECT id FROM tag WHERE name = ?', [name])
        if (!tag) {
          const [r] = await pool.query('INSERT INTO tag (name) VALUES (?)', [name])
          tag = { id: r.insertId }
        }
        await pool.query('INSERT INTO blog_tag (blog_id, tag_id) VALUES (?, ?)', [blogId, tag.id])
      }
    }
    res.json({ code: 200, message: '发布成功', data: { id: blogId } })
  } catch (e) { next(e) }
})

// Update blog
router.put('/blog/:id', authMiddleware, async (req, res, next) => {
  try {
    const [[existing]] = await pool.query('SELECT user_id FROM blog WHERE id = ?', [req.params.id])
    if (!existing) return res.json({ code: 404, message: '博客不存在' })
    if (existing.user_id !== req.user.id) return res.json({ code: 403, message: '无权编辑' })
    const { title, content, categoryId, tags, cover } = req.body
    await pool.query('UPDATE blog SET title = ?, content = ?, category_id = ?, cover = ?, status = "pending" WHERE id = ?',
      [title, content, categoryId || null, cover || null, req.params.id])
    if (tags !== undefined) {
      await pool.query('DELETE FROM blog_tag WHERE blog_id = ?', [req.params.id])
      const tagNames = tags.split(',').map(t => t.trim()).filter(Boolean)
      for (const name of tagNames) {
        let [[tag]] = await pool.query('SELECT id FROM tag WHERE name = ?', [name])
        if (!tag) { const [r] = await pool.query('INSERT INTO tag (name) VALUES (?)', [name]); tag = { id: r.insertId } }
        await pool.query('INSERT INTO blog_tag (blog_id, tag_id) VALUES (?, ?)', [req.params.id, tag.id])
      }
    }
    res.json({ code: 200, message: '编辑成功' })
  } catch (e) { next(e) }
})

// Delete blog
router.delete('/blog/:id', authMiddleware, async (req, res, next) => {
  try {
    const [[existing]] = await pool.query('SELECT user_id FROM blog WHERE id = ?', [req.params.id])
    if (!existing) return res.json({ code: 404, message: '博客不存在' })
    if (existing.user_id !== req.user.id && req.user.role !== 'admin') return res.json({ code: 403, message: '无权删除' })
    await pool.query('DELETE FROM blog_tag WHERE blog_id = ?', [req.params.id])
    await pool.query('DELETE FROM comment WHERE blog_id = ?', [req.params.id])
    await pool.query('DELETE FROM blog_like WHERE blog_id = ?', [req.params.id])
    await pool.query('DELETE FROM blog WHERE id = ?', [req.params.id])
    res.json({ code: 200, message: '删除成功' })
  } catch (e) { next(e) }
})

// Like / Unlike
router.post('/blog/:id/like', authMiddleware, async (req, res, next) => {
  try {
    const [[existing]] = await pool.query('SELECT id FROM blog_like WHERE user_id = ? AND blog_id = ?', [req.user.id, req.params.id])
    if (existing) {
      await pool.query('DELETE FROM blog_like WHERE id = ?', [existing.id])
      await pool.query('UPDATE blog SET likes = likes - 1 WHERE id = ?', [req.params.id])
      res.json({ code: 200, message: '取消点赞' })
    } else {
      await pool.query('INSERT INTO blog_like (user_id, blog_id) VALUES (?, ?)', [req.user.id, req.params.id])
      await pool.query('UPDATE blog SET likes = likes + 1 WHERE id = ?', [req.params.id])
      res.json({ code: 200, message: '点赞成功' })
    }
  } catch (e) { next(e) }
})

// Get related blogs
router.get('/blog/:id/related', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT b.id, b.title, b.summary, b.cover, b.likes, b.created_at, b.user_id, u.nickname as user_name, u.avatar as user_avatar FROM blog b LEFT JOIN user u ON b.user_id = u.id WHERE b.status = "approved" AND b.id != ? ORDER BY RAND() LIMIT 3', [req.params.id])
    res.json({ code: 200, data: rows })
  } catch (e) { next(e) }
})

module.exports = router
