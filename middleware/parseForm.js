// ============================================================
//  AromaBliss (Node) – middleware/parseForm.js
//
//  The frontend (unchanged from the original PHP version) sends
//  every POST as a multipart/form-data FormData object — even
//  plain text fields like login email/password, not just file
//  uploads. express.urlencoded()/express.json() only understand
//  application/x-www-form-urlencoded and application/json, so
//  they silently leave req.body empty for these requests.
//
//  multer().none() parses multipart/form-data with no file
//  fields and populates req.body correctly. Routes that DO
//  upload a file (admin add/edit product) use
//  middleware/upload.js (upload.single('image')) instead, which
//  does the same field-parsing plus handles the file.
// ============================================================
const multer = require('multer');

module.exports = multer().none();
