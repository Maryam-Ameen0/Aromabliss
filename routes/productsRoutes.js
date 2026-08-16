const express = require('express');
const router = express.Router();
const { getProducts } = require('../controllers/productsController');

// Was: products_api.php  →  now: /api/products
router.get('/', getProducts);

module.exports = router;
