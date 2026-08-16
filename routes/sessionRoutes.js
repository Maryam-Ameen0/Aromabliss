const express = require('express');
const router = express.Router();
const { checkSession } = require('../controllers/sessionController');

// Was: session_check.php  →  now: /api/session
router.get('/', checkSession);

module.exports = router;
