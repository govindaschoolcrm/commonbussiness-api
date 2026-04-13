const config = require('../config/config');

const getAll = (main_id, category = null) => {
  return new Promise((resolve, reject) => {
    let sql = 'SELECT * FROM cb_gallery WHERE main_id = ? AND status = 1';
    const params = [main_id];
    if (category && category !== 'All') { sql += ' AND category = ?'; params.push(category); }
    sql += ' ORDER BY sort_order ASC, id ASC';
    config.db.query(sql, params, (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
  });
};

const getAllAdmin = (main_id) => {
  return new Promise((resolve, reject) => {
    config.db.query(
      'SELECT * FROM cb_gallery WHERE main_id = ? ORDER BY sort_order ASC, id ASC',
      [main_id],
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
  });
};

const getCategories = (main_id) => {
  return new Promise((resolve, reject) => {
    config.db.query(
      'SELECT DISTINCT category FROM cb_gallery WHERE main_id = ? AND status = 1 AND category IS NOT NULL ORDER BY category ASC',
      [main_id],
      (error, result) => {
        if (error) reject(error);
        else resolve(result.map(r => r.category));
      }
    );
  });
};

const getById = (id, main_id) => {
  return new Promise((resolve, reject) => {
    config.db.query(
      'SELECT * FROM cb_gallery WHERE id = ? AND main_id = ? LIMIT 1',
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
    config.db.query('INSERT INTO cb_gallery SET ?', data, (error, result) => {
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
      `UPDATE cb_gallery SET ${setClause} WHERE id = ? AND main_id = ?`,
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
    config.db.query('DELETE FROM cb_gallery WHERE id = ? AND main_id = ?', [id, main_id], (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
  });
};

module.exports = { getAll, getAllAdmin, getCategories, getById, create, update, remove };
