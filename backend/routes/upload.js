const router = require('express').Router()
const multer = require('multer')
const path = require('path')
const { authMiddleware } = require('../middleware/auth')

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = req.path.includes('avatar') ? 'uploads/avatars' : 'uploads/covers'
    cb(null, path.join(__dirname, '..', dir))
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname)
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`)
  }
})

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/
    const ext = allowed.test(path.extname(file.originalname).toLowerCase())
    const mime = allowed.test(file.mimetype)
    if (ext && mime) cb(null, true)
    else cb(new Error('仅支持图片文件'))
  }
})

router.post('/avatar', authMiddleware, upload.single('file'), (req, res) => {
  if (!req.file) return res.json({ code: 400, message: '上传失败' })
  res.json({ code: 200, data: { url: `/uploads/avatars/${req.file.filename}` } })
})

router.post('/cover', authMiddleware, upload.single('file'), (req, res) => {
  if (!req.file) return res.json({ code: 400, message: '上传失败' })
  res.json({ code: 200, data: { url: `/uploads/covers/${req.file.filename}` } })
})

module.exports = router
