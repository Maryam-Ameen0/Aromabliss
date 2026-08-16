// ============================================================
//  AromaBliss (Node) – controllers/productsController.js
//  Ported from products_api.php
// ============================================================
const db = require('../config/db');

async function getProducts(req, res) {
    try {
        const [candles] = await db.query(
            "SELECT * FROM candles_products WHERE status='active' ORDER BY created_at DESC"
        );
        const [oils] = await db.query(
            "SELECT * FROM essential_oils WHERE status='active' ORDER BY created_at DESC"
        );

        res.json({ success: true, candles, oils });
    } catch (err) {
        console.error('Get products error:', err);
        res.json({ success: false, candles: [], oils: [] });
    }
}

module.exports = { getProducts };
