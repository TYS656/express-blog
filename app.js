const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
require('dotenv').config();
const connectDB = require('./config/db');
const { protect } = require('./middleware/auth');
connectDB();
const app = express();
const port = process.env.PORT || 3000;
// 在 app.js 中，挂载路由之前添加
app.use((req, res, next) => {
  res.locals.user = req.user; // 让所有模板都能直接访问 user
  next();
});
// 模板引擎
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
// 中间件
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
// 全局挂载 protect 中间件（自动设置 req.user）
app.use(protect);
// 路由
const postRoutes = require('./routes/post');
const authRoutes = require('./routes/auth');
app.use('/posts', postRoutes);
app.use('/', authRoutes);
app.use('/api/posts', require('./routes/api/posts'));
// 根路径重定向
app.get('/', (req, res) => {
  res.redirect('/posts');
});
// 404 & 错误处理
app.use((req, res) => {
  res.status(404).send('404 - 页面未找到');
});
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('500 - 服务器内部错误');
});
app.listen(port, () => {
  console.log(`博客系统运行在 http://localhost:${port}`);
});