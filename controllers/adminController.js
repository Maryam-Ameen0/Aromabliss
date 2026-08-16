// ============================================================
//  AromaBliss (Node) – controllers/adminController.js
//  Ported from admin_api.php — same actions, same response shapes.
//  The admin-only check itself lives in middleware/requireAdmin.js
//  and runs before any of this.
// ============================================================
const fs = require('fs');
const path = require('path');
const db = require('../config/db');

const ALLOWED_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

// GET/POST /api/admin  (action = ...)
async function handleAdmin(req, res) {
    const body = req.body || {};
    const action = body.action || req.query.action || '';

    switch (action) {
        case 'get_stats':
            return getStats(req, res);
        case 'get_products':
            return getProducts(req, res);
        case 'add_product':
            return addProduct(req, res);
        case 'edit_product':
            return editProduct(req, res);
        case 'delete_product':
            return deleteProduct(req, res);
        case 'get_orders':
            return getOrders(req, res);
        case 'get_order_detail':
            return getOrderDetail(req, res);
        case 'update_order_status':
            return updateOrderStatus(req, res);
        case 'get_users':
            return getUsers(req, res);
        case 'get_messages':
            return getMessages(req, res);
        case 'mark_message_read':
            return markMessageRead(req, res);
        case 'delete_message':
            return deleteMessage(req, res);
        default:
            return res.json({ success: false, message: `Unknown action: ${action}` });
    }
}

async function getStats(req, res) {
    try {
        const [[{ c: orders }]] = await db.query('SELECT COUNT(*) AS c FROM orders');
        const [[{ s: revenue }]] = await db.query(
            "SELECT COALESCE(SUM(total_amount),0) AS s FROM orders WHERE status != 'cancelled'"
        );
        const [[{ c: candles }]] = await db.query('SELECT COUNT(*) AS c FROM candles_products');
        const [[{ c: oils }]] = await db.query('SELECT COUNT(*) AS c FROM essential_oils');
        const [[{ c: users }]] = await db.query("SELECT COUNT(*) AS c FROM users WHERE role='customer'");
        const [[{ c: pending }]] = await db.query("SELECT COUNT(*) AS c FROM orders WHERE status='pending'");
        const [[{ c: unread }]] = await db.query('SELECT COUNT(*) AS c FROM contact_messages WHERE is_read=0');

        res.json({
            success: true,
            orders: Number(orders),
            revenue: Number(revenue).toFixed(2),
            candles: Number(candles),
            oils: Number(oils),
            users: Number(users),
            pending_orders: Number(pending),
            unread_messages: Number(unread)
        });
    } catch (err) {
        console.error('Get stats error:', err);
        res.json({ success: false, message: 'Could not load stats.' });
    }
}

async function getProducts(req, res) {
    try {
        const [candles] = await db.query('SELECT * FROM candles_products ORDER BY created_at DESC');
        const [oils] = await db.query('SELECT * FROM essential_oils ORDER BY created_at DESC');
        res.json({ success: true, candles, oils });
    } catch (err) {
        console.error('Admin get products error:', err);
        res.json({ success: false, message: 'Could not load products.' });
    }
}

async function addProduct(req, res) {
    try {
        const type = req.body.type || 'candle';
        const sku = (req.body.sku || '').trim();
        const name = (req.body.name || '').trim();
        const desc = (req.body.desc || '').trim();
        const price = parseFloat(req.body.price) || 0;
        const weight = parseInt(req.body.weight) || 0;
        const tag = (req.body.tag || '').trim();

        if (!sku || !name || price <= 0) {
            return res.json({ success: false, message: 'SKU, name, and a valid price are required.' });
        }

        const table = type === 'oil' ? 'essential_oils' : 'candles_products';

        const [existing] = await db.query(`SELECT id FROM ${table} WHERE sku = ?`, [sku]);
        if (existing.length > 0) {
            return res.json({ success: false, message: `SKU '${sku}' already exists. Use a unique SKU.` });
        }

        const image = req.file ? `uploads/${req.file.filename}` : '';
        const weightCol = type === 'oil' ? 'weight_ml' : 'weight_grams';

        await db.query(
            `INSERT INTO ${table} (sku, name, description, price, ${weightCol}, image, tag)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [sku, name, desc, price, weight, image, tag]
        );

        res.json({ success: true, message: `✓ Product "${name}" added successfully!` });
    } catch (err) {
        console.error('Add product error:', err);
        res.json({ success: false, message: 'Could not add product. Please try again.' });
    }
}

async function editProduct(req, res) {
    try {
        const id = parseInt(req.body.id) || 0;
        const type = req.body.type || 'candle';
        const name = (req.body.name || '').trim();
        const desc = (req.body.desc || '').trim();
        const price = parseFloat(req.body.price) || 0;
        const weight = parseInt(req.body.weight) || 0;
        const tag = (req.body.tag || '').trim();

        if (!id || !name || price <= 0) {
            return res.json({ success: false, message: 'Name and a valid price are required.' });
        }

        const table = type === 'oil' ? 'essential_oils' : 'candles_products';
        const weightCol = type === 'oil' ? 'weight_ml' : 'weight_grams';

        let newImage = null;
        if (req.file) {
            const [oldRows] = await db.query(`SELECT image FROM ${table} WHERE id = ?`, [id]);
            const oldImage = oldRows[0]?.image || '';
            if (oldImage && oldImage.startsWith('uploads/')) {
                const oldPath = path.join(__dirname, '..', 'public', oldImage);
                fs.unlink(oldPath, () => {}); // best-effort cleanup, same as PHP's @unlink
            }
            newImage = `uploads/${req.file.filename}`;
        }

        const setClauses = [`name = ?`, `description = ?`, `price = ?`, `${weightCol} = ?`, `tag = ?`];
        const params = [name, desc, price, weight, tag];
        if (newImage !== null) {
            setClauses.push('image = ?');
            params.push(newImage);
        }
        params.push(id);

        await db.query(`UPDATE ${table} SET ${setClauses.join(', ')} WHERE id = ?`, params);

        res.json({ success: true, message: '✓ Product updated successfully!' });
    } catch (err) {
        console.error('Edit product error:', err);
        res.json({ success: false, message: 'Could not update product. Please try again.' });
    }
}

async function deleteProduct(req, res) {
    try {
        const id = parseInt(req.body.id) || 0;
        const type = req.body.type || 'candle';
        const table = type === 'oil' ? 'essential_oils' : 'candles_products';

        const [rows] = await db.query(`SELECT image FROM ${table} WHERE id = ?`, [id]);
        const image = rows[0]?.image || '';
        if (image && image.startsWith('uploads/')) {
            const imgPath = path.join(__dirname, '..', 'public', image);
            fs.unlink(imgPath, () => {});
        }

        await db.query(`DELETE FROM ${table} WHERE id = ?`, [id]);
        res.json({ success: true, message: 'Product deleted.' });
    } catch (err) {
        console.error('Delete product error:', err);
        res.json({ success: false, message: 'Delete failed. Please try again.' });
    }
}

async function getOrders(req, res) {
    try {
        const [orders] = await db.query('SELECT * FROM orders ORDER BY created_at DESC');
        res.json({ success: true, orders });
    } catch (err) {
        console.error('Get orders error:', err);
        res.json({ success: false, message: 'Could not load orders.' });
    }
}

async function getOrderDetail(req, res) {
    try {
        const id = parseInt(req.body.id) || 0;
        const [orders] = await db.query('SELECT * FROM orders WHERE id = ?', [id]);
        if (orders.length === 0) {
            return res.json({ success: false, message: 'Order not found.' });
        }
        const [items] = await db.query('SELECT * FROM order_items WHERE order_id = ?', [id]);
        res.json({ success: true, order: orders[0], items });
    } catch (err) {
        console.error('Get order detail error:', err);
        res.json({ success: false, message: 'Could not load order.' });
    }
}

async function updateOrderStatus(req, res) {
    try {
        const id = parseInt(req.body.id) || 0;
        const status = (req.body.status || '').trim();

        if (!ALLOWED_STATUSES.includes(status)) {
            return res.json({ success: false, message: 'Invalid status value.' });
        }

        await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
        res.json({ success: true, message: `Status updated to: ${status}` });
    } catch (err) {
        console.error('Update order status error:', err);
        res.json({ success: false, message: 'Could not update order status.' });
    }
}

async function getUsers(req, res) {
    try {
        const [users] = await db.query(
            'SELECT id, full_name, email, role, created_at FROM users ORDER BY created_at DESC'
        );
        res.json({ success: true, users });
    } catch (err) {
        console.error('Get users error:', err);
        res.json({ success: false, message: 'Could not load users.' });
    }
}

async function getMessages(req, res) {
    try {
        const [messages] = await db.query('SELECT * FROM contact_messages ORDER BY sent_at DESC');
        res.json({ success: true, messages });
    } catch (err) {
        console.error('Get messages error:', err);
        res.json({ success: false, message: 'Could not load messages.' });
    }
}

async function markMessageRead(req, res) {
    try {
        const id = parseInt(req.body.id) || 0;
        await db.query('UPDATE contact_messages SET is_read = 1 WHERE id = ?', [id]);
        res.json({ success: true });
    } catch (err) {
        console.error('Mark message read error:', err);
        res.json({ success: false, message: 'Could not update message.' });
    }
}

async function deleteMessage(req, res) {
    try {
        const id = parseInt(req.body.id) || 0;
        await db.query('DELETE FROM contact_messages WHERE id = ?', [id]);
        res.json({ success: true, message: 'Message deleted.' });
    } catch (err) {
        console.error('Delete message error:', err);
        res.json({ success: false, message: 'Could not delete message.' });
    }
}

module.exports = { handleAdmin };
