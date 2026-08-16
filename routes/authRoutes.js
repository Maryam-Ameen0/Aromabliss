const express = require('express');
const router = express.Router();
const parseForm = require('../middleware/parseForm');
const { handleAuth } = require('../controllers/authController');

// Was: auth.php  →  now: /api/auth
router.post('/', parseForm, handleAuth);

module.exports = router;
