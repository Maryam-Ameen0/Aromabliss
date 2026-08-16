// ============================================================
//  AromaBliss (Node) – config/session.js
//  Session setup — replaces PHP's built-in $_SESSION.
//  Same concept: server-side session, cookie holds only the ID.
// ============================================================
const session = require('express-session');
require('dotenv').config();

const sessionMiddleware = session({
    secret: process.env.SESSION_SECRET || 'change_this_secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production', // requires HTTPS in production
        maxAge: 1000 * 60 * 60 * 24 * 7 // 7 days, same spirit as a typical PHP session lifetime
    }
});

module.exports = sessionMiddleware;
