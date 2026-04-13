const config = require('../config/config');

const getAll = (main_id, page = 1, limit = 10, category = null) => {
  return new Promise((resolve, reject) => {
    const offset = (page - 1) * limit;
    let sql = 'SELECT id, main_id, slug, title, excerpt, image, author, author_avatar, category, tags, read_time, published_at, created_at FROM cb_blogs WHERE main_id = ? AND status = 1';
    const params = [main_id];
    if (category) { sql += ' AND category = ?'; params.push(category); }
    sql += ' ORDER BY published_at DESC LIMIT ? OFFSET ?';
    params.push(Number(limit), Number(offset));
    config.db.query(sql, params, (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
  });
};

const countAll = (main_id, category = null) => {
  return new Promise((resolve, reject) => {
    let sql = 'SELECT COUNT(*) AS total FROM cb_blogs WHERE main_id = ? AND status = 1';
    const params = [main_id];
    if (category) { sql += ' AND category = ?'; params.push(category); }
    config.db.query(sql, params, (error, result) => {
      if (error) reject(error);
      else resolve(result[0].total);
    });
  });
};

const getLatest = (main_id, limit = 3) => {
  return new Promise((resolve, reject) => {
    config.db.query(
      'SELECT id, main_id, slug, title, excerpt, image, author, author_avatar, category, tags, read_time, published_at FROM cb_blogs WHERE main_id = ? AND status = 1 ORDER BY published_at DESC LIMIT ?',
      [main_id, Number(limit)],
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
  });
};

const getBySlug = (slug, main_id) => {
  return new Promise((resolve, reject) => {
    config.db.query(
      'SELECT * FROM cb_blogs WHERE slug = ? AND main_id = ? AND status = 1 LIMIT 1',
      [slug, main_id],
      (error, result) => {
        if (error) reject(error);
        else resolve(result[0] || null);
      }
    );
  });
};

const getById = (id, main_id) => {
  return new Promise((resolve, reject) => {
    config.db.query(
      'SELECT * FROM cb_blogs WHERE id = ? AND main_id = ? LIMIT 1',
      [id, main_id],
      (error, result) => {
        if (error) reject(error);
        else resolve(result[0] || null);
      }
    );
  });
};

const getRelated = (main_id, category, excludeId, limit = 2) => {
  return new Promise((resolve, reject) => {
    config.db.query(
      'SELECT id, slug, title, image, author, published_at, read_time FROM cb_blogs WHERE main_id = ? AND category = ? AND id != ? AND status = 1 ORDER BY published_at DESC LIMIT ?',
      [main_id, category, excludeId, Number(limit)],
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
  });
};

const checkSlugExists = (slug, main_id, excludeId = null) => {
  return new Promise((resolve, reject) => {
    let sql = 'SELECT id FROM cb_blogs WHERE slug = ? AND main_id = ?';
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
    config.db.query('INSERT INTO cb_blogs SET ?', data, (error, result) => {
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
      `UPDATE cb_blogs SET ${setClause} WHERE id = ? AND main_id = ?`,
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
    config.db.query('DELETE FROM cb_blogs WHERE id = ? AND main_id = ?', [id, main_id], (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
  });
};

module.exports = { getAll, countAll, getLatest, getBySlug, getById, getRelated, checkSlugExists, create, update, remove };
