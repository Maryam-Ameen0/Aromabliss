# 🕯️ AromaBliss — Node.js Edition

A full-stack e-commerce store for handcrafted candles and essential oils — **converted from the original PHP + MySQL + XAMPP version to Node.js + Express**, keeping the same database, the same frontend, and the same behavior throughout.

---

## What changed from the PHP version

| | Before (PHP) | Now (Node) |
|---|---|---|
| Backend | PHP scripts (`auth.php`, `cart_api.php`, etc.) | Express routes/controllers, same logic |
| Sessions | `$_SESSION` | `express-session` (same concept) |
| Passwords | `password_hash()` | `bcryptjs` |
| Database | MySQL via XAMPP | Same MySQL schema, unchanged — connected via `mysql2` |
| Frontend | Same HTML/CSS/JS | Unchanged, only the API URLs were updated (`auth.php` → `/api/auth`, etc.) |
| One-time setup scripts | `reset_admin.php`, `fix_passwords.php` (left sitting in the project) | `seed.js` — a single script, run once via `npm run seed` |
| Images | 29.5 MB total | 4.2 MB total (resized + recompressed, same filenames) |

Nothing about how the site *works* changed — this is the same store, running on different technology underneath.

---

## Tech Stack
- **Backend:** Node.js, Express
- **Database:** MySQL (via `mysql2`)
- **Sessions & Auth:** express-session, bcryptjs
- **File uploads:** Multer (product photos)
- **Frontend:** Plain HTML/CSS/JS (unchanged from the original)

---

## Getting Started

### 1. Import the database
The schema is untouched — same file, same tables:
```
mysql -u root -p < database/db_setup.sql
```

### 2. Configure your environment
```
cp .env.example .env
```
Open `.env` and set your MySQL password and a random session secret. Everything else can stay as-is for local use.

### 3. Install dependencies
```
npm install
```

### 4. Seed the admin & demo accounts
```
npm run seed
```
This creates (or safely resets) two accounts with passwords hashed fresh by Node — this matters because the original PHP `$2y$` bcrypt hash **does not verify correctly under Node's bcryptjs** (confirmed while building this). Always run this once after importing the database.

```
Admin    → admin@aromabliss.com    / Admin@123
Customer → customer@aromabliss.com / Customer@123
```
Safe to re-run any time — it updates existing accounts rather than duplicating them, and only seeds sample products if the tables are empty.

### 5. Run it
```
npm start        # production
npm run dev       # development, auto-restarts on changes (requires nodemon, already in devDependencies)
```
Open `http://localhost:3000/home.html`

---

## Project Structure
```
config/
  db.js              MySQL connection (mysql2, reads from .env)
  session.js          express-session setup
controllers/           One file per feature — same grouping as the old PHP files
routes/                 Express routes, mirrors controllers
middleware/
  requireAdmin.js       Blocks non-admin requests to /api/admin
  upload.js              Multer config for product photo uploads
  parseForm.js            Parses the multipart forms the frontend sends (see note below)
database/
  db_setup.sql            Full schema — unchanged from the original project
public/                   The frontend: every .html file, script.js, images, and uploads/
seed.js                    Run once: npm run seed
server.js                   App entry point
```

### A technical note worth knowing
The frontend sends **every** form (login, signup, cart, checkout, contact — not just image uploads) as `multipart/form-data` via JavaScript's `FormData`. Express's built-in body parsers only understand JSON and URL-encoded bodies, not multipart — so every route that receives a form needed `middleware/parseForm.js` (a small Multer wrapper) in front of it, not just the ones with file uploads. This was found and fixed by testing with real multipart requests, not just simplified ones — worth knowing if you add new form-based routes later, since it's an easy thing to miss.

---

## What's Been Tested
Every endpoint was tested against a real running database, and the full user journey was tested through an actual browser (not just API calls): sign up, log in, browse products, add to cart, complete checkout, and view the resulting order in the admin dashboard — including revenue, order count, and customer count updating correctly. Admin actions (add/edit/delete product with real image upload and cleanup, order status updates, message management) were also verified directly.

---

## Deploying It Online

Hosting free-tier offerings change often, so treat the specifics below as a starting point and check current pricing before committing to anything.

**The practical reality for this stack:** your Node app needs somewhere to run, and it needs a MySQL database somewhere. As of now, **Render doesn't support MySQL at all** (only Postgres/Redis), and **Railway no longer has a genuinely free ongoing tier** (a one-time trial credit, then ~$5/month). Two realistic paths:

### Option A — Simplest: Railway (app + database together)
Railway supports MySQL directly, so your whole project lives in one place.
1. Push this project to GitHub.
2. On Railway, create a new project from your GitHub repo.
3. Add a MySQL database from Railway's database menu — it gives you connection details automatically.
4. Set your app's environment variables (`DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `SESSION_SECRET`, `NODE_ENV=production`) using the values Railway gives you for the database it created.
5. Import `database/db_setup.sql` into that database (Railway's dashboard has a query console, or connect with a MySQL client using the credentials it gives you).
6. Run `npm run seed` once against the deployed database (Railway lets you run one-off commands, or you can temporarily point your local `.env` at the Railway database and run it from your machine).
7. Set the start command to `npm start`.

This costs a small amount per month (not free) but is the least fiddly option.

### Option B — Free but split across two services: Render + a separate free MySQL host
1. Deploy this project as a **Web Service** on Render (free tier — note it spins down after 15 minutes of inactivity, so the first request after a quiet period takes 30-60 seconds).
2. Since Render has no MySQL, sign up for a separate MySQL host — search "free MySQL hosting" and compare current options (offerings in this space change frequently).
3. Import `database/db_setup.sql` into that external database.
4. Set your Render environment variables to point at that external database's host/user/password/name, plus `SESSION_SECRET` and `NODE_ENV=production`.
5. Run `npm run seed` once, pointed at that database.
6. Build command: `npm install`. Start command: `npm start`.

Either way, **never commit your real `.env` file** — only `.env.example` should be in the repo (already handled by `.gitignore`).

---

## Known Limitations
- Cash on Delivery / manual payment methods only (EasyPaisa, JazzCash, Bank Transfer are shown as options in the UI but aren't wired to a real payment processor)
- Contact form saves messages to the database but doesn't send an email notification (the original PHP `mail()` call was fragile even on XAMPP and rarely worked without extra mail server setup — ask if you want a real email service wired in, e.g. Nodemailer or Resend)
- Sessions use the default in-memory store, which is fine for one server instance but would need a persistent session store (e.g. `connect-mysql-session`) if you ever scale to multiple server instances

## Dependency Notes
`package.json` pins `multer@^2.0.2`. Earlier 1.x versions (including `1.4.5-lts.1`, which `npm install` may warn about if you ever see an older lockfile) have a known denial-of-service vulnerability (CVE-2025-47944) — a malformed upload request could crash the whole server. 2.0.2+ patches it. If `npm install` ever shows a multer deprecation warning again, check `package.json` still says `^2.0.2` or later.
