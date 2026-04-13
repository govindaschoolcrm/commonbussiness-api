const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const fs = require('fs');
require('dotenv').config();

const jwtSecretKey = process.env.JWT_SECRET || 'cb_secret_key';
const jwtRefreshSecretKey = process.env.JWT_REFRESH_SECRET || 'cb_refresh_secret_key';
const tokenExpiresIn = process.env.JWT_EXPIRES_IN || '10h';
const refreshTokenExpiresIn = process.env.JWT_REFRESH_EXPIRES_IN || '30d';

function generateMD5(input) {
  const salt = process.env.PASS_SALT || 'cbsalt';
  const npass = input + 'Success' + salt;
  return crypto.createHash('md5').update(npass).digest('hex');
}

function errmsg(req, msg) {
  if (req.file) {
    fs.unlink(req.file.path, () => {});
  }
  return msg;
}

function date_format(raw) {
  const date = new Date(raw);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function makeJwt(payload, secretKey, expiresIn) {
  return jwt.sign(payload, secretKey, { expiresIn });
}

function getTokenByUsingToken(refreshToken) {
  try {
    const decoded = jwt.verify(refreshToken, jwtRefreshSecretKey);
    if (decoded) {
      const payload = { userId: decoded.userId, userEmail: decoded.userEmail, main_id: decoded.main_id, role: decoded.role };
      return makeJwt(payload, jwtSecretKey, tokenExpiresIn);
    }
  } catch (error) {
    return null;
  }
}

function generateSlug(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function getmediaurl(type) {
  const base = process.env.MEDIA_URL || 'http://localhost:5000/';
  const map = {
    image: 'upload/images/',
    gallery: 'upload/gallery/',
    blog: 'upload/blog/',
    avatar: 'upload/avatars/',
    service: 'upload/services/',
    banner: 'upload/banners/',
  };
  return base + (map[type] || 'upload/images/');
}

const catch_res = (er) => {
  console.error(er);
  return { msg: 'Internal Server Error', error: er.message || er, success: 2 };
};

module.exports = {
  generateMD5,
  errmsg,
  date_format,
  makeJwt,
  getTokenByUsingToken,
  generateSlug,
  getmediaurl,
  catch_res,
  jwtSecretKey,
  jwtRefreshSecretKey,
  tokenExpiresIn,
  refreshTokenExpiresIn,
};
