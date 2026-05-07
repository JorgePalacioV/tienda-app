const mysql = require('mysql2/promise');
require('dotenv').config();

// Pool de conexiones a la base de datos
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  charset: 'utf8mb4',
  timezone: 'Z',
});

// Forzar UTF-8 en cada conexión del pool
pool.on('connection', (conn) => {
  conn.query("SET NAMES 'utf8mb4'");
});

module.exports = pool;
