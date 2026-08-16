-- ============================================================
--  AromaBliss Database Setup — FIXED VERSION
--  Import once in phpMyAdmin → Import → Choose file → Go
-- ============================================================

CREATE DATABASE IF NOT EXISTS aromabliss CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE aromabliss;

-- ── USERS ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    full_name  VARCHAR(100)             NOT NULL,
    email      VARCHAR(150) UNIQUE      NOT NULL,
    password   VARCHAR(255)             NOT NULL,
    role       ENUM('customer','admin') DEFAULT 'customer',
    phone      VARCHAR(30)              DEFAULT '',
    address    TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ── CANDLES ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS candles_products (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    sku          VARCHAR(50) UNIQUE NOT NULL,
    name         VARCHAR(200),
    description  TEXT,
    price        DECIMAL(10,2) NOT NULL,
    weight_grams INT           DEFAULT 225,
    image        VARCHAR(255)  DEFAULT '',
    tag          VARCHAR(80)   DEFAULT '',
    status       ENUM('active','inactive') DEFAULT 'active',
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ── ESSENTIAL OILS ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS essential_oils (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    sku         VARCHAR(50) UNIQUE NOT NULL,
    name        VARCHAR(200),
    description TEXT,
    price       DECIMAL(10,2) NOT NULL,
    weight_ml   INT           DEFAULT 15,
    image       VARCHAR(255)  DEFAULT '',
    tag         VARCHAR(80)   DEFAULT '',
    status      ENUM('active','inactive') DEFAULT 'active',
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ── ORDERS ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
    id             INT AUTO_INCREMENT PRIMARY KEY,
    user_id        INT,
    full_name      VARCHAR(150)  NOT NULL,
    email          VARCHAR(150)  NOT NULL,
    phone          VARCHAR(30)   DEFAULT '',
    address        TEXT          NOT NULL,
    city           VARCHAR(100)  DEFAULT '',
    total_amount   DECIMAL(10,2) NOT NULL,
    payment_method VARCHAR(50)   DEFAULT 'COD',
    status         ENUM('pending','processing','shipped','delivered','cancelled') DEFAULT 'pending',
    notes          TEXT,
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- ── ORDER ITEMS ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS order_items (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    order_id     INT          NOT NULL,
    product_type ENUM('candle','oil') NOT NULL,
    product_id   INT,
    product_name VARCHAR(200) NOT NULL,
    quantity     INT          NOT NULL DEFAULT 1,
    price        DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

-- ── CONTACT MESSAGES ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS contact_messages (
    id       INT AUTO_INCREMENT PRIMARY KEY,
    name     VARCHAR(150) NOT NULL,
    email    VARCHAR(150) NOT NULL,
    subject  VARCHAR(255) DEFAULT '',
    message  TEXT         NOT NULL,
    is_read  TINYINT(1)   DEFAULT 0,
    sent_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ── NEWSLETTER ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS newsletter (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    email         VARCHAR(150) UNIQUE NOT NULL,
    subscribed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ── ADMIN ACCOUNT ────────────────────────────────────────────
-- Email: admin@aromabliss.com | Password: Admin@123
INSERT INTO users (full_name, email, password, role) VALUES
('Admin', 'admin@aromabliss.com',
 '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
 'admin')
ON DUPLICATE KEY UPDATE
  password = '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
  role = 'admin';

-- ── SAMPLE CUSTOMER ──────────────────────────────────────────
-- Email: customer@aromabliss.com | Password: Admin@123 (same hash for demo)
INSERT INTO users (full_name, email, password, role) VALUES
('Sara Ahmed', 'customer@aromabliss.com',
 '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
 'customer')
ON DUPLICATE KEY UPDATE
  password = '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi';

-- ── SAMPLE CANDLES ───────────────────────────────────────────
INSERT INTO candles_products (sku, name, description, price, weight_grams, image, tag) VALUES
('CNDL-001', 'Lavender Bliss',
 'A calming, serene blend to ease the mind and soften the evening. Hand-poured with 100% natural soy wax and pure lavender essential oil.',
 24.00, 225, 'candle levendrer.png', 'Bestseller'),
('CNDL-002', 'Vanilla Dream',
 'Warm, comforting, and enveloping — like a soft embrace on a quiet evening. Made with natural vanilla absolute and soy wax.',
 24.00, 225, 'candle venella.png', 'New Arrival'),
('CNDL-003', 'Jasmine Bliss',
 'Intoxicating and heady jasmine blooms captured in warm wax. A floral celebration for your living space.',
 32.00, 225, 'candle1.png', ''),
('CNDL-004', 'Rose and Oud',
 'A sophisticated fusion of Bulgarian rose and deep oud resin. Luxurious and long-lasting — burns up to 60 hours.',
 38.00, 225, 'candle2.png', 'Limited Edition')
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- ── SAMPLE OILS ──────────────────────────────────────────────
INSERT INTO essential_oils (sku, name, description, price, weight_ml, image, tag) VALUES
('EOIL-001', 'Rose Essential Oil',
 'Rich and deeply floral, cold-pressed from hand-harvested petals at peak bloom. Perfect for diffusers and skin blends.',
 18.00, 15, 'oil rose.png', 'Pure Oil'),
('EOIL-002', 'Jasmine Essential Oil',
 'Intoxicating and heady — jasmine classic night-blooming warmth in its purest form. Undiluted and ethically sourced.',
 22.00, 15, 'oil2.png', 'Fan Favourite'),
('EOIL-003', 'Lavender Essential Oil',
 'Calming lavender pure essential oil, cold-pressed at peak harvest. Ideal for relaxation and sleep support.',
 20.00, 15, 'oil rose.png', ''),
('EOIL-004', 'Peppermint Essential Oil',
 'Crisp and energising — pure peppermint oil for focus, clarity, and natural headache relief. 100% undiluted.',
 16.00, 15, 'oil2.png', 'Energising')
ON DUPLICATE KEY UPDATE name = VALUES(name);
