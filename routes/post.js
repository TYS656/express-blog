const router = require('express').Router();
const controller = require('../controllers/postController');
const { requireAuth } = require('../middleware/auth');
// 注意顺序：具体的路径 (如 /new) 要放在动态路径 (/:id) 前面，否则 /new 会被当作 id 处理
router.get('/', controller.list);          // GET  /posts
router.get('/new', requireAuth, controller.createForm);
router.get('/:id', controller.show);       // GET  /posts/123
router.post('/', requireAuth, controller.create);
router.post('/:id/delete', requireAuth, controller.delete);
module.exports = router;


