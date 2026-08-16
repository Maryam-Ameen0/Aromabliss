const express = require('express');
const router = express.Router();
const parseForm = require('../middleware/parseForm');
const { placeOrder } = require('../controllers/orderController');

// Was: order_api.php  →  now: /api/order
router.post('/', parseForm, placeOrder);

module.exports = router;
