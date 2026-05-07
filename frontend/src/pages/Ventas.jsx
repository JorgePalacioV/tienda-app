import { useState, useEffect } from 'react';
import api from '../api/axios';

const filaVacia = () => ({ producto_id: '', cantidad: '', error_producto: '', error_cantidad: '' });

export default function Ventas() {
  const [ventas, setVentas] = useState([]);
  const [productos, setProductos] = useState([]);
  const [filas, setFilas] = useState([filaVacia()]);
  const [mensaje, setMensaje] = useState(null);

  const cargarDatos = async () => {
    const [v, p] = await Promise.all([api.get('/ventas'), api.get('/productos')]);
    setVentas(v.data);
    setProductos(p.data);
  };

  useEffect(() => { cargarDatos(); }, []);

  const mostrarMensaje = (texto, tipo = 'exito') => {
    setMensaje({ texto, tipo });
    setTimeout(() => setMensaje(null), 3500);
  };

  const actualizarFila = (i, campo, valor) => {
    setFilas((prev) => prev.map((f, idx) => idx === i ? { ...f, [campo]: valor, [`error_${campo}`]: '' } : f));
  };

  const agregarFila = () => setFilas((prev) => [...prev, filaVacia()]);

  const eliminarFila = (i) => {
    if (filas.length === 1) return;
    setFilas((prev) => prev.filter((_, idx) => idx !== i));
  };

  const validar = () => {
    let valido = true;
    const nuevasFilas = filas.map((f) => {
      const errores = { error_producto: '', error_cantidad: '' };
      if (!f.producto_id) { errores.error_producto = 'Selecciona un producto'; valido = false; }
      if (!f.cantidad || isNaN(f.cantidad) || Number(f.cantidad) <= 0) { errores.error_cantidad = 'Cantidad inválida'; valido = false; }
      return { ...f, ...errores };
    });
    setFilas(nuevasFilas);
    return valido;
  };

  const registrarVentas = async (e) => {
    e.preventDefault();
    if (!validar()) return;
    try {
      const resultados = await Promise.all(
        filas.map((f) => api.post('/ventas', { producto_id: Number(f.producto_id), cantidad: Number(f.cantidad) }))
      );
      const totalGeneral = resultados.reduce((sum, r) => sum + Number(r.data.total), 0);
      mostrarMensaje(`${filas.length} venta(s) registrada(s). Total: $${totalGeneral.toLocaleString('es-CO')}`);
      setFilas([filaVacia()]);
      cargarDatos();
    } catch (err) {
      mostrarMensaje(err.response?.data?.error || 'Error al registrar las ventas', 'error');
    }
  };

  return (
    <div style={styles.page}>
      <h1 style={styles.titulo}>Ventas</h1>

      <div style={styles.card}>
        <h2 style={styles.subtitulo}>Registrar nueva venta</h2>

        {mensaje && (
          <div style={{ ...styles.mensaje, background: mensaje.tipo === 'error' ? '#fee2e2' : '#dcfce7', color: mensaje.tipo === 'error' ? '#b91c1c' : '#166534' }}>
            {mensaje.texto}
          </div>
        )}

        <form onSubmit={registrarVentas}>
          <table style={styles.tablaForm}>
            <thead>
              <tr style={styles.theadForm}>
                <th style={styles.thForm}>Producto</th>
                <th style={styles.thForm}>Cantidad</th>
                <th style={styles.thForm}></th>
              </tr>
            </thead>
            <tbody>
              {filas.map((fila, i) => (
                <tr key={i}>
                  <td style={styles.tdForm}>
                    <select
                      value={fila.producto_id}
                      onChange={(e) => actualizarFila(i, 'producto_id', e.target.value)}
                      style={{ ...styles.input, ...(fila.error_producto ? styles.inputError : {}) }}
                    >
                      <option value="">Selecciona un producto</option>
                      {productos.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.nombre} — Stock: {p.stock} — ${Number(p.precio).toLocaleString('es-CO')}
                        </option>
                      ))}
                    </select>
                    {fila.error_producto && <div style={styles.error}>{fila.error_producto}</div>}
                  </td>
                  <td style={{ ...styles.tdForm, width: '140px' }}>
                    <input
                      type="number"
                      min="1"
                      value={fila.cantidad}
                      onChange={(e) => actualizarFila(i, 'cantidad', e.target.value)}
                      style={{ ...styles.input, ...(fila.error_cantidad ? styles.inputError : {}) }}
                    />
                    {fila.error_cantidad && <div style={styles.error}>{fila.error_cantidad}</div>}
                  </td>
                  <td style={{ ...styles.tdForm, width: '50px', textAlign: 'center' }}>
                    <button
                      type="button"
                      onClick={() => eliminarFila(i)}
                      style={styles.btnEliminarFila}
                      disabled={filas.length === 1}
                      title="Eliminar fila"
                    >✕</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={styles.acciones}>
            <button type="button" onClick={agregarFila} style={styles.btnAgregar}>+ Agregar producto</button>
            <button type="submit" style={styles.btnRegistrar}>Registrar Venta</button>
          </div>
        </form>
      </div>

      <div style={styles.card}>
        <h2 style={styles.subtitulo}>Historial de ventas</h2>
        <div style={styles.tableWrapper}>
          <table style={styles.tabla}>
            <thead>
              <tr style={styles.thead}>
                <th style={styles.th}>#</th>
                <th style={styles.th}>Producto</th>
                <th style={styles.th}>Cantidad</th>
                <th style={styles.th}>Total</th>
                <th style={styles.th}>Fecha</th>
              </tr>
            </thead>
            <tbody>
              {ventas.length === 0 ? (
                <tr><td colSpan={5} style={styles.vacio}>No hay ventas registradas</td></tr>
              ) : ventas.map((v) => (
                <tr key={v.id} style={styles.tr}>
                  <td style={styles.td}>{v.id}</td>
                  <td style={styles.td}>{v.producto}</td>
                  <td style={styles.td}>{v.cantidad}</td>
                  <td style={styles.td}><strong>${Number(v.total).toLocaleString('es-CO')}</strong></td>
                  <td style={styles.td}>{new Date(v.fecha).toLocaleString('es-CO')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { padding: '2rem', maxWidth: '900px', margin: '0 auto' },
  titulo: { color: '#1e293b', fontSize: '1.6rem', marginBottom: '1.5rem' },
  subtitulo: { color: '#374151', fontSize: '1.1rem', marginBottom: '1rem' },
  card: { background: '#fff', borderRadius: '10px', padding: '1.5rem', marginBottom: '2rem', boxShadow: '0 1px 4px rgba(0,0,0,0.1)' },
  mensaje: { padding: '12px 16px', borderRadius: '8px', marginBottom: '1rem', fontWeight: '500' },
  tablaForm: { width: '100%', borderCollapse: 'collapse', marginBottom: '1rem' },
  theadForm: { background: '#f8fafc' },
  thForm: { padding: '8px 12px', textAlign: 'left', fontWeight: '600', color: '#64748b', fontSize: '0.8rem', textTransform: 'uppercase' },
  tdForm: { padding: '6px 8px', verticalAlign: 'top' },
  input: { width: '100%', padding: '9px 12px', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '0.95rem', boxSizing: 'border-box' },
  inputError: { borderColor: '#ef4444' },
  error: { color: '#ef4444', fontSize: '0.78rem', marginTop: '3px' },
  btnEliminarFila: {
    background: 'none', border: '1px solid #fca5a5', color: '#ef4444',
    borderRadius: '6px', width: '32px', height: '32px', cursor: 'pointer',
    fontSize: '0.8rem', marginTop: '2px',
  },
  acciones: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' },
  btnAgregar: {
    background: '#fff', border: '1px dashed #3b82f6', color: '#3b82f6',
    padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: '500',
  },
  btnRegistrar: {
    background: '#10b981', color: '#fff', border: 'none',
    padding: '10px 24px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600',
  },
  tableWrapper: { overflowX: 'auto' },
  tabla: { width: '100%', borderCollapse: 'collapse' },
  thead: { background: '#f8fafc' },
  th: { padding: '12px 16px', textAlign: 'left', fontWeight: '600', color: '#64748b', fontSize: '0.85rem', textTransform: 'uppercase' },
  tr: { borderBottom: '1px solid #f1f5f9' },
  td: { padding: '12px 16px', color: '#374151' },
  vacio: { textAlign: 'center', padding: '2rem', color: '#9ca3af' },
};
