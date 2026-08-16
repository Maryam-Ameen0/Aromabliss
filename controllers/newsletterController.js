// ============================================================
//  AromaBliss (Node) – controllers/newsletterController.js
//  Ported from newsletter_api.php
// ============================================================
const db = require('../config/db');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function subscribe(req, res) {
    try {
        const email = (req.body.email || '').trim();

        if (!email || !EMAIL_PATTERN.test(email)) {
            return res.json({ success: false, message: 'Please enter a valid email address.' });
        }

        await db.query(
            'INSERT INTO newsletter (email) VALUES (?) ON DUPLICATE KEY UPDATE email=email',
            [email]
        );

        res.json({ success: true, message: '✦ Welcome to the Aroma Circle!' });
    } catch (err) {
        console.error('Newsletter subscribe error:', err);
        res.json({ success: false, message: 'Could not subscribe. Please try again.' });
    }
}

module.exports = { subscribe };
