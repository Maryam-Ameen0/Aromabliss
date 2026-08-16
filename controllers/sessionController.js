// ============================================================
//  AromaBliss (Node) – controllers/sessionController.js
//  Ported from session_check.php
// ============================================================
function checkSession(req, res) {
    if (req.session.userId) {
        res.json({
            logged_in: true,
            id: req.session.userId,
            name: req.session.userName || '',
            email: req.session.userEmail || '',
            role: req.session.userRole || 'customer'
        });
    } else {
        res.json({ logged_in: false });
    }
}

module.exports = { checkSession };
