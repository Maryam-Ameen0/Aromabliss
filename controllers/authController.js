// ============================================================
//  AromaBliss (Node) – controllers/authController.js
//  Ported from auth.php — same validation rules and messages,
//  session used exactly like PHP's $_SESSION.
// ============================================================
const bcrypt = require('bcryptjs');
const db = require('../config/db');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/auth  (action = signup | login | logout)
async function handleAuth(req, res) {
    const action = req.body.action || '';

    if (action === 'signup') return signup(req, res);
    if (action === 'login') return login(req, res);
    if (action === 'logout') return logout(req, res);

    res.json({ success: false, message: 'Invalid action.' });
}

async function signup(req, res) {
    try {
        const name = (req.body.name || '').trim();
        const email = (req.body.email || '').trim();
        const password = req.body.password || '';

        if (!name || !email || !password) {
            return res.json({ success: false, message: 'All fields are required.' });
        }
        if (!EMAIL_PATTERN.test(email)) {
            return res.json({ success: false, message: 'Invalid email address.' });
        }
        if (password.length < 6) {
            return res.json({ success: false, message: 'Password must be at least 6 characters.' });
        }

        const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.json({ success: false, message: 'Email already registered. Please sign in.' });
        }

        const hash = await bcrypt.hash(password, 10);
        const [result] = await db.query(
            "INSERT INTO users (full_name, email, password, role) VALUES (?, ?, ?, 'customer')",
            [name, email, hash]
        );

        req.session.userId = result.insertId;
        req.session.userName = name;
        req.session.userEmail = email;
        req.session.userRole = 'customer';

        res.json({ success: true, message: `Welcome to AromaBliss, ${name}!`, role: 'customer' });
    } catch (err) {
        console.error('Signup error:', err);
        res.json({ success: false, message: 'Registration failed. Please try again.' });
    }
}

async function login(req, res) {
    try {
        const email = (req.body.email || '').trim();
        const password = req.body.password || '';

        if (!email || !password) {
            return res.json({ success: false, message: 'Email and password are required.' });
        }

        const [rows] = await db.query(
            'SELECT id, full_name, password, role FROM users WHERE email = ?',
            [email]
        );
        if (rows.length === 0) {
            return res.json({ success: false, message: 'No account found with that email.' });
        }

        const user = rows[0];
        const passwordMatches = await bcrypt.compare(password, user.password);
        if (!passwordMatches) {
            return res.json({ success: false, message: 'Incorrect password. Please try again.' });
        }

        req.session.userId = user.id;
        req.session.userName = user.full_name;
        req.session.userEmail = email;
        req.session.userRole = user.role;

        const redirect = user.role === 'admin' ? 'admin.html' : 'products.html';
        res.json({
            success: true,
            message: `Welcome back, ${user.full_name}!`,
            role: user.role,
            redirect
        });
    } catch (err) {
        console.error('Login error:', err);
        res.json({ success: false, message: 'Something went wrong. Please try again.' });
    }
}

function logout(req, res) {
    req.session.destroy(() => {
        res.json({ success: true, redirect: 'login.html' });
    });
}

module.exports = { handleAuth };
