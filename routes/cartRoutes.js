const express = require('express');
const router = express.Router();
const parseForm = require('../middleware/parseForm');
const { handleCart } = require('../controllers/cartController');

// Was: cart_api.php  →  now: /api/cart
router.get('/', handleCart);
router.post('/', parseForm, handleCart);

module.exports = router;
