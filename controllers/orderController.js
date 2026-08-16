// ============================================================
//  AromaBliss (Node) – controllers/orderController.js
//  Ported from order_api.php
// ============================================================
const db = require('../config/db');

async function placeOrder(req, res) {
    try {
        const fullName = (req.body.full_name || '').trim();
        const email = (req.body.email || '').trim();
        const phone = (req.body.phone || '').trim();
        const city = (req.body.city || '').trim();
        const address = (req.body.address || '').trim();
        const notes = (req.body.notes || '').trim();
        const paymentMethod = (req.body.payment_method || 'COD').trim();
        const total = parseFloat(req.body.total) || 0;

        if (!fullName || !email || !address) {
            return res.json({ success: false, message: 'Name, email, and address are required.' });
        }

        let cartItems;
        try {
            cartItems = JSON.parse(req.body.cart || '[]');
        } catch {
            cartItems = [];
        }
        if (!Array.isArray(cartItems) || cartItems.length === 0) {
            return res.json({ success: false, message: 'Your cart is empty.' });
        }

        const userId = req.session.userId || null;

        const [orderResult] = await db.query(
            `INSERT INTO orders (user_id, full_name, email, phone, city, address, total_amount, payment_method, notes)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [userId, fullName, email, phone, city, address, total, paymentMethod, notes]
        );
        const orderId = orderResult.insertId;

        for (const item of cartItems) {
            await db.query(
                `INSERT INTO order_items (order_id, product_type, product_id, product_name, quantity, price)
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    orderId,
                    item.type || '',
                    parseInt(item.id) || 0,
                    item.name || '',
                    parseInt(item.qty) || 1,
                    parseFloat(item.price) || 0
                ]
            );
        }

        req.session.cart = {};

        res.json({ success: true, order_id: orderId, message: 'Order placed successfully!' });
    } catch (err) {
        console.error('Place order error:', err);
        res.json({ success: false, message: 'Failed to place order. Please try again.' });
    }
}

module.exports = { placeOrder };
