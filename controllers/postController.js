const Post = require('../models/post');
// 显示所有文章（按创建时间倒序，并填充作者信息）
exports.list = async (req, res) => {
  try {
    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .populate('author', 'username');
    res.render('posts', { posts, user: req.user || null });
  } catch (err) {
    console.error(err);
    res.status(500).send('服务器错误');
  }
};
// 显示单篇文章详情
exports.show = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate('author', 'username');
    if (!post) return res.status(404).send('文章不存在');
    res.render('post', { post, user: req.user || null });
  } catch (err) {
    res.status(404).send('文章不存在');
  }
};
// 显示创建表单（需要登录）
exports.createForm = (req, res) => {
  res.render('create', { user: req.user });
};
// 处理创建文章
exports.create = async (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title || !content) {
      return res.status(400).send('标题和内容不能为空');
    }
    await Post.create({
      title,
      content,
      author: req.user._id,   // 从认证中间件获取
    });
    res.redirect('/posts');
  } catch (err) {
    console.error(err);
    res.status(500).send('创建失败');
  }
};
// 处理删除文章（仅作者可删除）
exports.delete = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).send('文章不存在');
    // 权限校验：当前登录用户是否是作者
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).send('无权限删除此文章');
    }
    await post.deleteOne();
    res.redirect('/posts');
  } catch (err) {
    console.error(err);
    res.status(500).send('删除失败');
  }
};