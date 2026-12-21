const router = require('express').Router();
const legalController = require('../controllers/legal.controller');

// Public JSON endpoints consumed by the mobile app.
router.get('/privacy-policy', legalController.privacyJson);
router.get('/terms-and-conditions', legalController.termsJson);

module.exports = router;
