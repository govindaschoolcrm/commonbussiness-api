const config = require('../config/config');

const getAll = (main_id, status = null, page = 1, limit = 20) => {
  return new Promise((resolve, reject) => {
    const offset = (page - 1) * limit;
    let sql = 'SELECT * FROM cb_contacts WHERE main_id = ?';
    const params = [main_id];
    if (status) { sql += ' AND status = ?'; params.push(status); }
    sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(Number(limit), Number(offset));
    config.db.query(sql, params, (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
  });
};

const countAll = (main_id, status = null) => {
  return new Promise((resolve, reject) => {
    let sql = 'SELECT COUNT(*) AS total FROM cb_contacts WHERE main_id = ?';
    const params = [main_id];
    if (status) { sql += ' AND status = ?'; params.push(status); }
    config.db.query(sql, params, (error, result) => {
      if (error) reject(error);
      else resolve(result[0].total);
    });
  });
};

const getById = (id, main_id) => {
  return new Promise((resolve, reject) => {
    config.db.query(
      'SELECT * FROM cb_contacts WHERE id = ? AND main_id = ? LIMIT 1',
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
    config.db.query('INSERT INTO cb_contacts SET ?', data, (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
  });
};

const updateStatus = (id, main_id, status, replied_at = null) => {
  return new Promise((resolve, reject) => {
    const data = { status };
    if (replied_at) data.replied_at = replied_at;
    const setClause = Object.keys(data).map(k => `\`${k}\`=?`).join(', ');
    const values = [...Object.values(data), id, main_id];
    config.db.query(
      `UPDATE cb_contacts SET ${setClause} WHERE id = ? AND main_id = ?`,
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
    config.db.query('DELETE FROM cb_contacts WHERE id = ? AND main_id = ?', [id, main_id], (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
  });
};

const getUnreadCount = (main_id) => {
  return new Promise((resolve, reject) => {
    config.db.query(
      "SELECT COUNT(*) AS count FROM cb_contacts WHERE main_id = ? AND status = 'new'",
      [main_id],
      (error, result) => {
        if (error) reject(error);
        else resolve(result[0].count);
      }
    );
  });
};

module.exports = { getAll, countAll, getById, create, updateStatus, remove, getUnreadCount };
