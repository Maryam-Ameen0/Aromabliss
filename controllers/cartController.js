// ============================================================
//  AromaBliss (Node) – controllers/cartController.js
//  Ported from cart_api.php — cart lives in the session, exactly
//  like the original PHP ($_SESSION['cart']).
// ============================================================
const db = require('../config/db');

function getCart(req) {
    if (!req.session.cart) req.session.cart = {};
    return req.session.cart;
}

function sumQty(cart) {
    return Object.values(cart).reduce((sum, item) => sum + item.qty, 0);
}

function sumTotal(cart) {
    return Object.values(cart).reduce((sum, item) => sum + item.price * item.qty, 0);
}

// GET/POST /api/cart  (action = add | remove | update | get | clear)
async function handleCart(req, res) {
    const body = req.body || {};
    const action = body.action || req.query.action || '';

    if (action === 'add') return addToCart(req, res);
    if (action === 'remove') return removeFromCart(req, res);
    if (action === 'update') return updateCart(req, res);
    if (action === 'get') return getCartItems(req, res);
    if (action === 'clear') return clearCart(req, res);

    res.json({ success: false, message: 'Invalid action.' });
}

async function addToCart(req, res) {
    try {
        const type = req.body.type || '';
        const id = parseInt(req.body.id) || 0;
        const qty = parseInt(req.body.qty) || 1;

        if (!type || !id) {
            return res.json({ success: false, message: 'Invalid product.' });
        }

        const cart = getCart(req);
        const key = `${type}_${id}`;

        if (cart[key]) {
            cart[key].qty += qty;
        } else {
            const table = type === 'candle' ? 'candles_products' : 'essential_oils';
            const [rows] = await db.query(`SELECT name, price, image FROM ${table} WHERE id = ?`, [id]);

            if (rows.length === 0) {
                return res.json({ success: false, message: 'Product not found.' });
            }
            const row = rows[0];
            cart[key] = {
                type,
                id,
                name: row.name,
                price: Number(row.price),
                image: row.image,
                qty
            };
        }

        req.session.cart = cart;
        res.json({ success: true, count: sumQty(cart) });
    } catch (err) {
        console.error('Add to cart error:', err);
        res.json({ success: false, message: 'Something went wrong adding this to your cart.' });
    }
}

function removeFromCart(req, res) {
    const key = req.body.key || '';
    const cart = getCart(req);
    delete cart[key];
    req.session.cart = cart;
    res.json({ success: true, count: sumQty(cart) });
}

function updateCart(req, res) {
    const key = req.body.key || '';
    const qty = parseInt(req.body.qty) || 1;
    const cart = getCart(req);

    if (cart[key]) {
        if (qty <= 0) delete cart[key];
        else cart[key].qty = qty;
    }
    req.session.cart = cart;

    const total = sumTotal(cart);
    res.json({ success: true, count: sumQty(cart), total: total.toFixed(2) });
}

function getCartItems(req, res) {
    const cart = getCart(req);
    const total = sumTotal(cart);
    res.json({
        items: Object.values(cart),
        count: sumQty(cart),
        total: total.toFixed(2)
    });
}

function clearCart(req, res) {
    req.session.cart = {};
    res.json({ success: true });
}

module.exports = { handleCart };
