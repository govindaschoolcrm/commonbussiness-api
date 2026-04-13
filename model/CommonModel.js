const config = require('../config/config');
const fs = require('fs');
const path = require('path');

async function getrow(table, where, col = '*') {
  return new Promise((resolve, reject) => {
    config.db.query(`SELECT ${col} FROM ${table} WHERE ${where}`, (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
  });
}

async function getrowpara(col = '*', table, where, param = []) {
  return new Promise((resolve, reject) => {
    config.db.query(`SELECT ${col} FROM ${table} WHERE ${where}`, param, (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
  });
}

async function deleterow(table, where) {
  return new Promise((resolve, reject) => {
    config.db.query(`DELETE FROM ${table} WHERE ${where}`, (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
  });
}

async function deleterowpara(table, where, param = []) {
  return new Promise((resolve, reject) => {
    config.db.query(`DELETE FROM ${table} WHERE ${where}`, param, (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
  });
}

async function insertRow(table, data) {
  return new Promise((resolve, reject) => {
    config.db.query(`INSERT INTO ${table} SET ?`, data, (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
  });
}

async function updateRow(table, data, where, param = []) {
  return new Promise((resolve, reject) => {
    const setClause = Object.keys(data).map(k => `\`${k}\`=?`).join(', ');
    const values = [...Object.values(data), ...param];
    config.db.query(`UPDATE ${table} SET ${setClause} WHERE ${where}`, values, (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
  });
}

async function queryRaw(sql, param = []) {
  return new Promise((resolve, reject) => {
    config.db.query(sql, param, (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
  });
}

async function deletefile(table, where, col, folder = 'images') {
  return new Promise((resolve, reject) => {
    config.db.query(`SELECT ${col} FROM ${table} WHERE ${where}`, (error, result) => {
      if (error) {
        reject(error);
      } else {
        const filename = result[0] ? result[0][col] : null;
        if (filename) {
          const filepath = path.join(__dirname, '..', 'upload', folder, filename);
          fs.unlink(filepath, () => {});
        }
        resolve(result);
      }
    });
  });
}

module.exports = {
  getrow,
  getrowpara,
  deleterow,
  deleterowpara,
  insertRow,
  updateRow,
  queryRaw,
  deletefile,
};
