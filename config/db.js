// ============================================================
//  AromaBliss (Node) – config/db.js
//  Database connection — mysql2 with promise support
// ============================================================
const mysql = require('mysql2');
require('dotenv').config();

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'aromabliss',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

const db = pool.promise();

// Fail loudly on startup if the DB config is wrong, instead of silently
// erroring on the first request (mirrors the old db.php connect_error check)
db.query('SELECT 1')
    .then(() => console.log('✅ MySQL connected successfully'))
    .catch((err) => {
        console.error('❌ Database Connection Failed:', err.message);
        console.error('   Make sure MySQL is running and you have imported database/db_setup.sql');
    });

module.exports = db;
