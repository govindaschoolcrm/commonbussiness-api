const config = require('../config/config');

const getAll = (main_id) => {
  return new Promise((resolve, reject) => {
    config.db.query(
      'SELECT * FROM cb_testimonials WHERE main_id = ? AND status = 1 ORDER BY sort_order ASC, id ASC',
      [main_id],
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
  });
};

const getAllAdmin = (main_id) => {
  return new Promise((resolve, reject) => {
    config.db.query(
      'SELECT * FROM cb_testimonials WHERE main_id = ? ORDER BY sort_order ASC, id ASC',
      [main_id],
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
  });
};

const getById = (id, main_id) => {
  return new Promise((resolve, reject) => {
    config.db.query(
      'SELECT * FROM cb_testimonials WHERE id = ? AND main_id = ? LIMIT 1',
      [id, main_id],
      (error, result) => {
        if (error) reject(error);
        else resolve(result[0] || null);
      }
    );
  });
};

const create = (data) => {
  return new Promise((resolve, reject) => {
    config.db.query('INSERT INTO cb_testimonials SET ?', data, (error, result) => {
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
      `UPDATE cb_testimonials SET ${setClause} WHERE id = ? AND main_id = ?`,
      values,
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
  });
};

const remove = (id, main_id) => {
  return new Promise((resolve, reject) => {
    config.db.query('DELETE FROM cb_testimonials WHERE id = ? AND main_id = ?', [id, main_id], (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
  });
};

module.exports = { getAll, getAllAdmin, getById, create, update, remove };
