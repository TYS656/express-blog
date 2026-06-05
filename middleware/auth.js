const jwt = require('jsonwebtoken');
const User = require('../models/user');
// 保护路由：验证 JWT 并将用户信息挂载到 req.user
const protect = async (req, res, next) => {
  let token;
  // 优先从 Cookie 读取（适合浏览器环境）
  if (req.cookies.token) {
    token = req.cookies.token;
  } 
  // 其次从 Authorization header 读取（API 客户端）
  else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) {
    // 未登录，但不直接阻止，而是让 req.user = null
    req.user = null;
    return next();
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    next();
  } catch (err) {
    req.user = null;
    next();
  }
};
// 强制登录中间件（用于需要登录的路由）
const requireAuth = (req, res, next) => {
  if (!req.user) {
    return res.redirect('/login');
  }
  next();
};
module.exports = { protect, requireAuth };