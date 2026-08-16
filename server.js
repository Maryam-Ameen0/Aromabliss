// ============================================================
//  AromaBliss (Node) – server.js
//  Entry point. Serves the frontend (public/) and mounts every
//  API route that used to be a separate .php file.
// ============================================================
require('dotenv').config();
const express = require('express');
const path = require('path');
const sessionMiddleware = require('./config/session');

const app = express();

// ---------- Core middleware ----------
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(sessionMiddleware);

// ---------- Frontend (static files: html/css/js/images) ----------
app.use(express.static(path.join(__dirname, 'public')));

// ---------- API routes (each mirrors an old .php file) ----------
app.use('/api/auth', require('./routes/authRoutes')); //          was auth.php
app.use('/api/session', require('./routes/sessionRoutes')); //    was session_check.php
app.use('/api/cart', require('./routes/cartRoutes')); //          was cart_api.php
app.use('/api/order', require('./routes/orderRoutes')); //        was order_api.php
app.use('/api/products', require('./routes/productsRoutes')); //  was products_api.php
app.use('/api/contact', require('./routes/contactRoutes')); //    was contact_api.php
app.use('/api/newsletter', require('./routes/newsletterRoutes')); // was newsletter_api.php
app.use('/api/admin', require('./routes/adminRoutes')); //        was admin_api.php

// ---------- 404 for unknown API routes ----------
app.use('/api', (req, res) => {
    res.status(404).json({ success: false, message: 'API route not found.' });
});

// ---------- Global error handler ----------
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ success: false, message: 'Something went wrong on the server.' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 AromaBliss running at http://localhost:${PORT}`);
});
