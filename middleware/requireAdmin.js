// ============================================================
//  AromaBliss (Node) – middleware/requireAdmin.js
//  Mirrors the auth check at the top of the old admin_api.php
// ============================================================
function requireAdmin(req, res, next) {
    if (!req.session.userId || req.session.userRole !== 'admin') {
        return res.json({ success: false, message: 'Unauthorized. Please log in as admin.' });
    }
    next();
}

module.exports = requireAdmin;
