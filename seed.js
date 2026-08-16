// ============================================================
//  AromaBliss (Node) – seed.js
//  Run once after setting up the database:  npm run seed
//
//  This replaces the old reset_admin.php / fix_passwords.php.
//  Those were meant to be deleted after one use and left sitting
//  in the project as security risks — this script isn't part of
//  the running app at all, so there's nothing to forget to delete.
//
//  It creates (or safely resets) the admin and demo customer
//  accounts with a password hash generated right here by Node,
//  so there's no risk of a hash-format mismatch between PHP and
//  Node bcrypt implementations. It also seeds sample products,
//  but only if the product tables are empty — running this again
//  later won't duplicate anything.
// ============================================================
require('dotenv').config();
const bcrypt = require('bcryptjs');
const db = require('./config/db');

const ADMIN_EMAIL = 'admin@aromabliss.com';
const ADMIN_PASSWORD = 'Admin@123';
const CUSTOMER_EMAIL = 'customer@aromabliss.com';
const CUSTOMER_PASSWORD = 'Customer@123';

async function upsertUser(name, email, password, role) {
    const hash = await bcrypt.hash(password, 10);
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);

    if (existing.length > 0) {
        await db.query('UPDATE users SET password = ?, role = ?, full_name = ? WHERE email = ?', [
            hash,
            role,
            name,
            email
        ]);
        console.log(`  ↻ Updated existing account: ${email}`);
    } else {
        await db.query('INSERT INTO users (full_name, email, password, role) VALUES (?, ?, ?, ?)', [
            name,
            email,
            hash,
            role
        ]);
        console.log(`  ✓ Created account: ${email}`);
    }
}

async function seedProductsIfEmpty() {
    const [[{ c: candleCount }]] = await db.query('SELECT COUNT(*) AS c FROM candles_products');
    const [[{ c: oilCount }]] = await db.query('SELECT COUNT(*) AS c FROM essential_oils');

    if (candleCount === 0) {
        await db.query(
            `INSERT INTO candles_products (sku, name, description, price, weight_grams, image, tag) VALUES
             ('CNDL-001','Lavender Bliss','A calming, serene blend to ease the mind and soften the evening. Hand-poured with 100% natural soy wax and pure lavender essential oil.',24.00,225,'candle levendrer.png','Bestseller'),
             ('CNDL-002','Vanilla Dream','Warm, comforting, and enveloping — like a soft embrace on a quiet evening. Made with natural vanilla absolute and soy wax.',24.00,225,'candle venella.png','New Arrival'),
             ('CNDL-003','Jasmine Bliss','Intoxicating and heady jasmine blooms captured in warm wax. A floral celebration for your living space.',32.00,225,'candle1.png',''),
             ('CNDL-004','Rose and Oud','A sophisticated fusion of Bulgarian rose and deep oud resin. Luxurious and long-lasting — burns up to 60 hours.',38.00,225,'candle2.png','Limited Edition')`
        );
        console.log('  ✓ Seeded 4 sample candles');
    } else {
        console.log(`  ↻ Candles table already has ${candleCount} product(s), skipped`);
    }

    if (oilCount === 0) {
        await db.query(
            `INSERT INTO essential_oils (sku, name, description, price, weight_ml, image, tag) VALUES
             ('EOIL-001','Rose Essential Oil','Rich and deeply floral, cold-pressed from hand-harvested petals at peak bloom. Perfect for diffusers and skin blends.',18.00,15,'oil rose.png','Pure Oil'),
             ('EOIL-002','Jasmine Essential Oil','Intoxicating and heady — jasmine classic night-blooming warmth in its purest form. Undiluted and ethically sourced.',22.00,15,'oil2.png','Fan Favourite'),
             ('EOIL-003','Lavender Essential Oil','Calming lavender pure essential oil, cold-pressed at peak harvest. Ideal for relaxation and sleep support.',20.00,15,'oil rose.png',''),
             ('EOIL-004','Peppermint Essential Oil','Crisp and energising — pure peppermint oil for focus, clarity, and natural headache relief. 100% undiluted.',16.00,15,'oil2.png','Energising')`
        );
        console.log('  ✓ Seeded 4 sample essential oils');
    } else {
        console.log(`  ↻ Oils table already has ${oilCount} product(s), skipped`);
    }
}

async function main() {
    console.log('Seeding AromaBliss database...\n');

    console.log('Users:');
    await upsertUser('Admin', ADMIN_EMAIL, ADMIN_PASSWORD, 'admin');
    await upsertUser('Sara Ahmed', CUSTOMER_EMAIL, CUSTOMER_PASSWORD, 'customer');

    console.log('\nProducts:');
    await seedProductsIfEmpty();

    console.log('\nDone! You can log in with:');
    console.log(`  Admin    → ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
    console.log(`  Customer → ${CUSTOMER_EMAIL} / ${CUSTOMER_PASSWORD}`);

    process.exit(0);
}

main().catch((err) => {
    console.error('Seeding failed:', err);
    process.exit(1);
});
