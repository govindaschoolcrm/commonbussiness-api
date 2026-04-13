const config = require('../config/config');

const createMain = (data) => {
  return new Promise((resolve, reject) => {
    config.db.query('INSERT INTO cb_main SET ?', data, (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
  });
};

const createUser = (data) => {
  return new Promise((resolve, reject) => {
    config.db.query('INSERT INTO cb_users SET ?', data, (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
  });
};

const getUserByEmail = (email) => {
  return new Promise((resolve, reject) => {
    config.db.query(
      'SELECT u.*, m.business_name FROM cb_users u INNER JOIN cb_main m ON m.id = u.main_id WHERE u.email = ? AND u.status = 1 LIMIT 1',
      [email],
      (error, result) => {
        if (error) reject(error);
        else resolve(result[0] || null);
      }
    );
  });
};

const getUserById = (id) => {
  return new Promise((resolve, reject) => {
    config.db.query(
      'SELECT u.id, u.main_id, u.name, u.email, u.role, u.status, m.business_name FROM cb_users u INNER JOIN cb_main m ON m.id = u.main_id WHERE u.id = ? LIMIT 1',
      [id],
      (error, result) => {
        if (error) reject(error);
        else resolve(result[0] || null);
      }
    );
  });
};

const getMainById = (id) => {
  return new Promise((resolve, reject) => {
    config.db.query('SELECT * FROM cb_main WHERE id = ? LIMIT 1', [id], (error, result) => {
      if (error) reject(error);
      else resolve(result[0] || null);
    });
  });
};

const updatePassword = (user_id, password) => {
  return new Promise((resolve, reject) => {
    config.db.query('UPDATE cb_users SET password = ? WHERE id = ?', [password, user_id], (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
  });
};

module.exports = { createMain, createUser, getUserByEmail, getUserById, getMainById, updatePassword };
