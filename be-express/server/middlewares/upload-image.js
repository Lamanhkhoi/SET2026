const multer = require('multer');
const path = require('path');
const fs = require('fs');

// File lưu ở server/uploads/ (đã nằm trong .gitignore). Tạo folder nếu chưa có.
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// mimetype -> đuôi file. Giữ đuôi để express.static chọn đúng Content-Type (image/png...).
const EXTENSIONS = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/gif': '.gif',
  'image/webp': '.webp',
};

const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) => cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${EXTENSIONS[file.mimetype]}`),
  }),
  limits: { fileSize: 1024 * 1024, files: 1 }, // tối đa 1MB -> vượt thì MulterError LIMIT_FILE_SIZE
  fileFilter: (req, file, cb) => {
    if (!EXTENSIONS[file.mimetype]) {
      const err = new Error('Chỉ nhận ảnh png, jpg, gif, webp');
      err.status = 400;
      cb(err);
      return;
    }
    cb(null, true);
  },
});

module.exports = upload.single('image'); // field tên "image"
