const fs = require('node:fs');
const path = require('node:path');
const multer = require('multer');
const AppError = require('../utils/app-error');

const uploadDirectory = path.resolve(__dirname, '../../uploads');
fs.mkdirSync(uploadDirectory, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, uploadDirectory),
  filename: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase() || '.jpg';
    callback(null, `profile-${req.user.id}-${Date.now()}${extension}`);
  },
});

const imageUpload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      return callback(new AppError(400, 'Photo must be a JPG, PNG, or WebP image.'));
    }
    return callback(null, true);
  },
});

module.exports = imageUpload;
