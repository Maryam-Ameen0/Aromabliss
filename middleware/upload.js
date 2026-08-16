// ============================================================
//  AromaBliss (Node) – middleware/upload.js
//  Product image upload — mirrors admin_api.php's handleImageUpload()
// ============================================================
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadDir = path.join(__dirname, '..', 'public', 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        // Same naming pattern as the old PHP: prod_<timestamp>_<random>.<ext>
        const ext = path.extname(file.originalname).toLowerCase();
        const filename = `prod_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}${ext}`;
        cb(null, filename);
    }
});

const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];

function fileFilter(req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedExtensions.includes(ext)) {
        cb(null, true);
    } else {
        cb(null, false); // silently reject, same as the old PHP (returned null, no image saved)
    }
}

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});

module.exports = upload;
