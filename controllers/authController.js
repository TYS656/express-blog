const User = require('../models/user');
const jwt = require('jsonwebtoken');
// 生成 JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};
// 注册页面
exports.registerForm = (req, res) => {
  res.render('register', { user: req.user });
};
// 处理注册
exports.register = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const userExists = await User.findOne({ $or: [{ email }, { username }] });
    if (userExists) {
      return res.status(400).send('用户名或邮箱已被注册');
    }
    const user = await User.create({ username, email, password });
    const token = generateToken(user._id);
    res.cookie('token', token, { httpOnly: true, maxAge: 30 * 24 * 60 * 60 * 1000 });
    res.redirect('/posts');
  } catch (err) {
    console.error(err);
    res.status(500).send('注册失败');
  }
};
// 登录页面
exports.loginForm = (req, res) => {
  res.render('login', { user: req.user });
};
// 处理登录
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (user && (await user.matchPassword(password))) {
      const token = generateToken(user._id);
      res.cookie('token', token, { httpOnly: true, maxAge: 30 * 24 * 60 * 60 * 1000 });
      res.redirect('/posts');
    } else {
      res.status(401).send('邮箱或密码错误');
    }
  } catch (err) {
    res.status(500).send('登录失败');
  }
};
// 登出
exports.logout = (req, res) => {
  res.clearCookie('token');
  res.redirect('/posts');
};