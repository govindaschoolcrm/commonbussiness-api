const config = require('../config/config');

const getAll = (main_id) => {
  return new Promise((resolve, reject) => {
    config.db.query(
      'SELECT * FROM cb_services WHERE main_id = ? AND status = 1 ORDER BY sort_order ASC, id ASC',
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
      'SELECT * FROM cb_services WHERE main_id = ? ORDER BY sort_order ASC, id ASC',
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
      'SELECT * FROM cb_services WHERE id = ? AND main_id = ? LIMIT 1',
      [id, main_id],
      (error, result) => {
        if (error) reject(error);
        else resolve(result[0] || null);
      }
    );
  });
};

const getBySlug = (slug, main_id) => {
  return new Promise((resolve, reject) => {
    config.db.query(
      'SELECT * FROM cb_services WHERE slug = ? AND main_id = ? AND status = 1 LIMIT 1',
      [slug, main_id],
      (error, result) => {
        if (error) reject(error);
        else resolve(result[0] || null);
      }
    );
  });
};

const checkSlugExists = (slug, main_id, excludeId = null) => {
  return new Promise((resolve, reject) => {
    let sql = 'SELECT id FROM cb_services WHERE slug = ? AND main_id = ?';
    const params = [slug, main_id];
    if (excludeId) { sql += ' AND id != ?'; params.push(excludeId); }
    config.db.query(sql, params, (error, result) => {
      if (error) reject(error);
      else resolve(result.length > 0);
    });
  });
};

const create = (data) => {
  return new Promise((resolve, reject) => {
    config.db.query('INSERT INTO cb_services SET ?', data, (error, result) => {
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
      `UPDATE cb_services SET ${setClause} WHERE id = ? AND main_id = ?`,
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
    config.db.query('DELETE FROM cb_services WHERE id = ? AND main_id = ?', [id, main_id], (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
  });
};

module.exports = { getAll, getAllAdmin, getById, getBySlug, checkSlugExists, create, update, remove };
