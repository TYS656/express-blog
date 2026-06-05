const express = require('express');
const router = express.Router();
const Post = require('../../models/post');
const { protect } = require('../../middleware/auth');
// GET /api/posts - 获取所有文章
router.get('/', async (req, res) => {
  try {
    const posts = await Post.find().sort('-createdAt').populate('author', 'username');
    res.json({ success: true, data: posts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
// GET /api/posts/:id - 获取单篇文章
router.get('/:id', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate('author', 'username');
    if (!post) return res.status(404).json({ success: false, message: '文章不存在' });
    res.json({ success: true, data: post });
  } catch (err) {
    res.status(404).json({ success: false, message: '文章不存在' });
  }
});
// POST /api/posts - 创建文章（需要认证）
router.post('/', protect, async (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title || !content) {
      return res.status(400).json({ success: false, message: '标题和内容不能为空' });
    }
    const post = await Post.create({
      title,
      content,
      author: req.user._id,
    });
    res.status(201).json({ success: true, data: post });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
// PUT /api/posts/:id - 更新文章（仅作者）
router.put('/:id', protect, async (req, res) => {
  try {
    let post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: '文章不存在' });
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: '无权限' });
    }
    post.title = req.body.title || post.title;
    post.content = req.body.content || post.content;
    post = await post.save();
    res.json({ success: true, data: post });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
// DELETE /api/posts/:id - 删除文章（仅作者）
router.delete('/:id', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: '文章不存在' });
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: '无权限' });
    }
    await post.deleteOne();
    res.json({ success: true, message: '删除成功' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
module.exports = router;