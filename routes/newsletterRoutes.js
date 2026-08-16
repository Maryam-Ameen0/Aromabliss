const express = require('express');
const router = express.Router();
const parseForm = require('../middleware/parseForm');
const { subscribe } = require('../controllers/newsletterController');

// Was: newsletter_api.php  →  now: /api/newsletter
router.post('/', parseForm, subscribe);

module.exports = router;
