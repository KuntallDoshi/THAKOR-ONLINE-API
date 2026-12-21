const router = require('express').Router();
const profileController = require('../controllers/profile.controller');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');
const asyncHandler = require('../utils/async-handler');

router.use(auth);
router.get('/stats', asyncHandler(profileController.stats));
router.get('/directory', asyncHandler(profileController.list));
router.get('/me', asyncHandler(profileController.getMine));
router.put('/me', upload.single('photo'), asyncHandler(profileController.saveMine));
router.get('/:id', asyncHandler(profileController.getOne));

module.exports = router;
