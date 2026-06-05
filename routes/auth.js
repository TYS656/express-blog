const express = require('express');
const router = express.Router();
const { registerForm, register, loginForm, login, logout } = require('../controllers/authController');
router.get('/register', registerForm);
router.post('/register', register);
router.get('/login', loginForm);
router.post('/login', login);
router.get('/logout', logout);
module.exports = router;