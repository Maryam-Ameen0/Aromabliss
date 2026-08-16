// ============================================================
//  AromaBliss (Node) – controllers/contactController.js
//  Ported from contact_api.php
//
//  Note on email: the original PHP used mail() to notify the admin,
//  which only works if the server has mail configured (and rarely
//  does even on XAMPP without extra setup). This port saves the
//  message to the database — the reliable part that always worked —
//  and skips the fragile mail() call. If you want real email
//  notifications, ask and I'll wire up a proper service (e.g.
//  Nodemailer + Gmail app password, or Resend/SendGrid).
// ============================================================
const db = require('../config/db');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function submitContact(req, res) {
    try {
        const name = (req.body.name || '').trim();
        const email = (req.body.email || '').trim();
        const subject = (req.body.subject || '').trim();
        const message = (req.body.message || '').trim();

        if (!name || !email || !message) {
            return res.json({ success: false, message: 'Name, email, and message are required.' });
        }
        if (!EMAIL_PATTERN.test(email)) {
            return res.json({ success: false, message: 'Please enter a valid email address.' });
        }

        await db.query(
            'INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)',
            [name, email, subject, message]
        );

        res.json({ success: true, message: "Your message has been sent! We'll be in touch soon." });
    } catch (err) {
        console.error('Contact submit error:', err);
        res.json({ success: false, message: 'Could not save message. Please try again.' });
    }
}

module.exports = { submitContact };
