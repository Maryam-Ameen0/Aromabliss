/* =========================================================
   AromaBliss – script.js  (Light mode only)
   ========================================================= */

/* ── 1. NEWSLETTER SUBSCRIBE ─────────────────────────────── */
const subscribeBtn = document.getElementById('subscribe-btn');
const nlEmail      = document.getElementById('nl-email');
const welcomeMsg   = document.getElementById('welcome-msg');

if (subscribeBtn) {
    subscribeBtn.addEventListener('click', function () {
        if (!nlEmail.value.trim()) {
            alert('Please enter your email address to subscribe.');
            nlEmail.focus();
            return;
        }
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(nlEmail.value.trim())) {
            alert('Please enter a valid email address.');
            nlEmail.focus();
            return;
        }
        if (welcomeMsg) welcomeMsg.style.display = 'block';
        subscribeBtn.style.background = '#6B5B95';
        subscribeBtn.style.color      = '#fff';
        subscribeBtn.textContent      = '✓ Subscribed';
        subscribeBtn.disabled         = true;
    });
}

/* ── 2. CHARACTER COUNTER ─────────────────────────────────── */
const charCount = document.getElementById('char-count');
if (nlEmail && charCount) {
    nlEmail.addEventListener('keyup', function () {
        const len    = nlEmail.value.length;
        const maxLen = parseInt(nlEmail.getAttribute('maxlength')) || 60;
        charCount.textContent = `${len} / ${maxLen} characters`;
        charCount.style.color = len > maxLen * 0.85
            ? 'rgba(196,116,74,0.9)'
            : 'rgba(245,237,216,0.5)';
    });
}

/* ── 3. INPUT FOCUS EFFECTS ──────────────────────────────── */
if (nlEmail) {
    nlEmail.addEventListener('focus', function () {
        if (this.parentElement) {
            this.parentElement.style.borderColor = 'var(--gold)';
            this.parentElement.style.boxShadow   = '0 0 0 3px rgba(200,150,60,0.2)';
        }
    });
    nlEmail.addEventListener('blur', function () {
        if (this.parentElement) {
            this.parentElement.style.borderColor = 'rgba(200,150,60,0.4)';
            this.parentElement.style.boxShadow   = 'none';
        }
    });
}

/* ── 4. LIGHT MODE ONLY — dark mode removed ──────────────── */
// Always enforce light mode, clear any saved dark preference
localStorage.removeItem('theme');
document.body.classList.remove('dark-mode');

const themeToggle = document.getElementById('theme-toggle');
if (themeToggle) {
    themeToggle.textContent = '☀ Light';
    themeToggle.title       = 'Light mode active';
    themeToggle.addEventListener('click', function () {
        themeToggle.textContent = '☀ Light Mode';
        setTimeout(() => { themeToggle.textContent = '☀ Light'; }, 1200);
    });
}

/* ── 5. NAV HOVER GLOW ───────────────────────────────────── */
document.querySelectorAll('.nav-links a').forEach(function (link) {
    link.addEventListener('mouseover', function () { this.classList.add('js-hovered'); });
    link.addEventListener('mouseout',  function () { this.classList.remove('js-hovered'); });
});

/* ── 6. SCROLL REVEAL for cards ──────────────────────────── */
function revealCards() {
    document.querySelectorAll('.card').forEach(function (card) {
        const rect = card.getBoundingClientRect();
        if (rect.top < window.innerHeight - 60) {
            card.style.opacity   = '1';
            card.style.transform = 'translateY(0)';
        }
    });
}
document.querySelectorAll('.card').forEach(function (card) {
    card.style.opacity    = '0';
    card.style.transform  = 'translateY(30px)';
    card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
});
window.addEventListener('load',   revealCards);
window.addEventListener('scroll', revealCards);

/* ── 7. ENTER KEY on newsletter input ────────────────────── */
if (nlEmail && subscribeBtn) {
    nlEmail.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') subscribeBtn.click();
    });
}

/* ── 8. ADD TO CART feedback (static pages) ──────────────── */
document.querySelectorAll('.card-btn').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
        e.preventDefault();
        const original        = btn.textContent;
        btn.textContent       = '✓ Added!';
        btn.style.background  = 'var(--gold)';
        btn.style.color       = 'var(--text-dark)';
        btn.style.borderColor = 'var(--gold)';
        setTimeout(function () {
            btn.textContent       = original;
            btn.style.background  = '';
            btn.style.color       = '';
            btn.style.borderColor = '';
        }, 1800);
    });
});

/* ── 9. RESET welcome msg on edit ────────────────────────── */
if (nlEmail && welcomeMsg) {
    nlEmail.addEventListener('input', function () {
        if (nlEmail.value.length > 0) welcomeMsg.style.display = 'none';
    });
}

/* ── 10. WISHLIST TOGGLE ─────────────────────────────────── */
document.querySelectorAll('.card-wishlist').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
        e.stopPropagation();
        btn.textContent = btn.textContent === '♡' ? '♥' : '♡';
        btn.style.color = btn.textContent === '♥' ? 'var(--petal-rose, #C4747A)' : '';
    });
});
