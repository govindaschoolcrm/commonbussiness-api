const jwt = require('jsonwebtoken');
const utility = require('../utility/utility');

const authenticateJWT = (req, res, next) => {
  const main_id = req.body.main_id || req.query.main_id || '';
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : authHeader.trim();

  if (!token) {
    return res.status(401).json({ success: 21, error: 'Token not provided' });
  }

  jwt.verify(token, utility.jwtSecretKey, (err, decoded) => {
    if (err) {
      return res.status(403).json({ success: 21, error: 'Failed/Expired to authenticate token' });
    }
    if (decoded.main_id && main_id && decoded.main_id != main_id) {
      return res.status(403).json({ success: 22, error: 'Error! Invalid Activity' });
    }
    req.decoded = decoded;
    next();
  });
};

module.exports = authenticateJWT;
