const { randomUUID } = require('crypto');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

const imageMimeTypes = {
  'image/png': 'png',
  'image/jpg': 'jpg',
  'image/jpeg': 'jpeg',
  'image/webp': 'webp',
};

// Ensure upload dirs exist
const uploadDirs = [
  'upload/images', 'upload/banners', 'upload/gallery',
  'upload/blog', 'upload/avatars', 'upload/services',
];
uploadDirs.forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

// Determine destination folder based on field name
function getDestination(fieldname) {
  const map = {
    banner_image: 'upload/banners',
    gallery_image: 'upload/gallery',
    blog_image: 'upload/blog',
    avatar: 'upload/avatars',
    service_image: 'upload/services',
  };
  return map[fieldname] || 'upload/images';
}

const imageUpload = multer({
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, getDestination(file.fieldname));
    },
    filename: (req, file, cb) => {
      const ext = imageMimeTypes[file.mimetype];
      const fname = `${file.fieldname}_${randomUUID()}`;
      cb(null, `${fname}.${ext}`);
    },
  }),
  fileFilter: (req, file, cb) => {
    const isValid = !!imageMimeTypes[file.mimetype];
    cb(isValid ? null : new Error('Invalid image type. Allowed: jpg, png, webp'), isValid);
  },
});

module.exports = { imageUpload };
