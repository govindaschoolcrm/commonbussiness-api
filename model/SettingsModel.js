const config = require('../config/config');

const getByMainId = (main_id) => {
  return new Promise((resolve, reject) => {
    config.db.query(
      'SELECT s.*, m.business_name, m.owner_name, m.owner_email, m.owner_phone, m.logo AS company_logo FROM cb_settings s INNER JOIN cb_main m ON m.id = s.main_id WHERE s.main_id = ? LIMIT 1',
      [main_id],
      (error, result) => {
        if (error) reject(error);
        else resolve(result[0] || null);
      }
    );
  });
};

const create = (data) => {
  return new Promise((resolve, reject) => {
    config.db.query('INSERT INTO cb_settings SET ?', data, (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
  });
};

const update = (id, main_id, data) => {
  return new Promise((resolve, reject) => {
    const setClause = Object.keys(data).map(k => `\`${k}\`=?`).join(', ');
    const values = [...Object.values(data), id, main_id];
    config.db.query(
      `UPDATE cb_settings SET ${setClause} WHERE id = ? AND main_id = ?`,
      values,
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
  });
};

const updateMainInfo = (main_id, data) => {
  return new Promise((resolve, reject) => {
    const setClause = Object.keys(data).map(k => `\`${k}\`=?`).join(', ');
    const values = [...Object.values(data), main_id];
    config.db.query(
      `UPDATE cb_main SET ${setClause} WHERE id = ?`,
      values,
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
  });
};

module.exports = { getByMainId, create, update, updateMainInfo };
