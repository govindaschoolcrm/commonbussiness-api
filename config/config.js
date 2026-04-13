const mysql2 = require('mysql2');
require('dotenv').config();

const db = mysql2.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Verify connection on startup
db.getConnection((err, connection) => {
  if (err) {
    console.error('DB connection failed:', err.message);
    return;
  }
  console.log('MySQL connected successfully');
  connection.release();
});

module.exports = { db };
