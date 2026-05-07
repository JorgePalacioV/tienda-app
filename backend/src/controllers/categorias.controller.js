const pool = require('../db/connection');

const getAll = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM categorias ORDER BY nombre');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener categorías' });
  }
};

module.exports = { getAll };
