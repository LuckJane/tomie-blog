const router = require('express').Router()
const { authMiddleware, optionalAuth } = require('../middleware/auth')
const pool = require('../config/db')

// Get blog comments
router.get('/blog/:id/comments', async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.*, u.nickname as user_name, u.avatar as user_avatar
       FROM comment c
       LEFT JOIN user u ON c.user_id = u.id
       WHERE c.blog_id = ?
       ORDER BY c.created_at DESC`, [req.params.id]
    )
    res.json({ code: 200, data: { list: rows, total: rows.length } })
  } catch (e) { next(e) }
})

// Create comment
router.post('/blog/:id/comments', authMiddleware, async (req, res, next) => {
  try {
    const { content, parentId } = req.body
    if (!content) return res.json({ code: 400, message: '评论内容不能为空' })
    const [result] = await pool.query('INSERT INTO comment (blog_id, user_id, content, parent_id) VALUES (?, ?, ?, ?)',
      [req.params.id, req.user.id, content, parentId || null])
    await pool.query('UPDATE blog SET comments = comments + 1 WHERE id = ?', [req.params.id])
    res.json({ code: 200, message: '评论成功', data: { id: result.insertId } })
  } catch (e) { next(e) }
})

// Delete comment
router.delete('/comments/:id', authMiddleware, async (req, res, next) => {
  try {
    const [[existing]] = await pool.query('SELECT user_id, blog_id FROM comment WHERE id = ?', [req.params.id])
    if (!existing) return res.json({ code: 404, message: '评论不存在' })
    if (existing.user_id !== req.user.id && req.user.role !== 'admin') return res.json({ code: 403, message: '无权删除' })
    await pool.query('DELETE FROM comment WHERE id = ?', [req.params.id])
    await pool.query('UPDATE blog SET comments = comments - 1 WHERE id = ?', [existing.blog_id])
    res.json({ code: 200, message: '删除成功' })
  } catch (e) { next(e) }
})

// Like comment
router.post('/comments/:id/like', authMiddleware, async (req, res, next) => {
  try {
    await pool.query('UPDATE comment SET likes = likes + 1 WHERE id = ?', [req.params.id])
    res.json({ code: 200, message: '点赞成功' })
  } catch (e) { next(e) }
})

module.exports = router
