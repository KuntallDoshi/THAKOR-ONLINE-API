const router = require('express').Router();
const authController = require('../controllers/auth.controller');
const auth = require('../middleware/auth');
const asyncHandler = require('../utils/async-handler');

router.post('/signup', asyncHandler(authController.signup));
router.post('/login', asyncHandler(authController.login));
router.get('/me', auth, asyncHandler(authController.me));

module.exports = router;
