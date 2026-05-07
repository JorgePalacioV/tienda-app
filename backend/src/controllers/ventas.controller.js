const pool = require('../db/connection');

// Obtener todas las ventas con nombre del producto
const getAll = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT v.*, p.nombre AS producto, p.precio AS precio_unitario
      FROM ventas v
      LEFT JOIN productos p ON v.producto_id = p.id
      ORDER BY v.fecha DESC
    `);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener ventas' });
  }
};

// Registrar una venta (descuenta stock automáticamente)
const create = async (req, res) => {
  const { producto_id, cantidad } = req.body;
  if (!producto_id || !cantidad || cantidad <= 0) {
    return res.status(400).json({ error: 'producto_id y cantidad son obligatorios' });
  }
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [[producto]] = await conn.query('SELECT * FROM productos WHERE id = ?', [producto_id]);
    if (!producto) {
      await conn.rollback();
      return res.status(404).json({ error: 'Producto no encontrado' });
    }
    if (producto.stock < cantidad) {
      await conn.rollback();
      return res.status(400).json({ error: 'Stock insuficiente' });
    }

    const total = producto.precio * cantidad;
    await conn.query('INSERT INTO ventas (producto_id, cantidad, total) VALUES (?, ?, ?)', [producto_id, cantidad, total]);
    await conn.query('UPDATE productos SET stock = stock - ? WHERE id = ?', [cantidad, producto_id]);

    await conn.commit();
    res.status(201).json({ mensaje: 'Venta registrada correctamente', total });
  } catch (error) {
    await conn.rollback();
    res.status(500).json({ error: 'Error al registrar la venta' });
  } finally {
    conn.release();
  }
};

module.exports = { getAll, create };
