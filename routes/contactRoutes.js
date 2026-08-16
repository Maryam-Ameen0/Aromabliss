const express = require('express');
const router = express.Router();
const parseForm = require('../middleware/parseForm');
const { submitContact } = require('../controllers/contactController');

// Was: contact_api.php  →  now: /api/contact
router.post('/', parseForm, submitContact);

module.exports = router;
