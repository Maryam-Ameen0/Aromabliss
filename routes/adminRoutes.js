const express = require('express');
const router = express.Router();
const requireAdmin = require('../middleware/requireAdmin');
const upload = require('../middleware/upload');
const { handleAdmin } = require('../controllers/adminController');

// Was: admin_api.php  →  now: /api/admin
// Every request here must be a logged-in admin (checked before the controller runs)
router.get('/', requireAdmin, handleAdmin);
router.post('/', requireAdmin, upload.single('image'), handleAdmin);

module.exports = router;
