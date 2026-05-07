import { useState, useEffect } from 'react';
import api from '../api/axios';
import ProductoModal from '../components/ProductoModal';

export default function Productos() {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [productoEditar, setProductoEditar] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [mensaje, setMensaje] = useState(null);

  const cargarDatos = async () => {
    const [p, c] = await Promise.all([api.get('/productos'), api.get('/categorias')]);
    setProductos(p.data);
    setCategorias(c.data);
  };

  useEffect(() => { cargarDatos(); }, []);

  const mostrarMensaje = (texto, tipo = 'exito') => {
    setMensaje({ texto, tipo });
    setTimeout(() => setMensaje(null), 3000);
  };

  const abrirNuevo = () => { setProductoEditar(null); setModalAbierto(true); };
  const abrirEditar = (p) => { setProductoEditar(p); setModalAbierto(true); };
  const cerrarModal = () => setModalAbierto(false);

  const guardar = async (datos) => {
    try {
      if (productoEditar) {
        await api.put(`/productos/${productoEditar.id}`, datos);
        mostrarMensaje('Producto actualizado correctamente');
      } else {
        await api.post('/productos', datos);
        mostrarMensaje('Producto creado correctamente');
      }
      cerrarModal();
      cargarDatos();
    } catch {
      mostrarMensaje('Error al guardar el producto', 'error');
    }
  };

  const eliminar = async (id) => {
    if (!window.confirm('¿Seguro que deseas eliminar este producto?')) return;
    try {
      await api.delete(`/productos/${id}`);
      mostrarMensaje('Producto eliminado correctamente');
      cargarDatos();
    } catch {
      mostrarMensaje('Error al eliminar el producto', 'error');
    }
  };

  const productosFiltrados = productos.filter((p) =>
    p.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h1 style={styles.titulo}>Gestión de Productos</h1>
        <button onClick={abrirNuevo} style={styles.btnNuevo}>+ Nuevo Producto</button>
      </div>

      {mensaje && (
        <div style={{ ...styles.mensaje, background: mensaje.tipo === 'error' ? '#fee2e2' : '#dcfce7', color: mensaje.tipo === 'error' ? '#b91c1c' : '#166534' }}>
          {mensaje.texto}
        </div>
      )}

      <input
        type="text"
        placeholder="Buscar producto..."
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        style={styles.buscador}
      />

      <div style={styles.tableWrapper}>
        <table style={styles.tabla}>
          <thead>
            <tr style={styles.thead}>
              <th style={styles.th}>Nombre</th>
              <th style={styles.th}>Categoría</th>
              <th style={styles.th}>Precio</th>
              <th style={styles.th}>Stock</th>
              <th style={styles.th}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {productosFiltrados.length === 0 ? (
              <tr><td colSpan={5} style={styles.vacio}>No hay productos</td></tr>
            ) : productosFiltrados.map((p) => (
              <tr key={p.id} style={styles.tr}>
                <td style={styles.td}>
                  <strong>{p.nombre}</strong>
                  {p.descripcion && <div style={styles.desc}>{p.descripcion}</div>}
                </td>
                <td style={styles.td}>
                  <span style={styles.badge}>{p.categoria || 'Sin categoría'}</span>
                </td>
                <td style={styles.td}>${Number(p.precio).toLocaleString('es-CO')}</td>
                <td style={styles.td}>
                  <span style={{ ...styles.stock, color: p.stock <= 5 ? '#dc2626' : '#16a34a' }}>
                    {p.stock}
                  </span>
                </td>
                <td style={styles.td}>
                  <button onClick={() => abrirEditar(p)} style={styles.btnEditar}>Editar</button>
                  <button onClick={() => eliminar(p.id)} style={styles.btnEliminar}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalAbierto && (
        <ProductoModal
          producto={productoEditar}
          categorias={categorias}
          onClose={cerrarModal}
          onGuardar={guardar}
        />
      )}
    </div>
  );
}

const styles = {
  page: { padding: '2rem', maxWidth: '1100px', margin: '0 auto' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  titulo: { color: '#1e293b', fontSize: '1.6rem', margin: 0 },
  btnNuevo: {
    background: '#3b82f6', color: '#fff', border: 'none',
    padding: '10px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: '600',
  },
  mensaje: {
    padding: '12px 16px', borderRadius: '8px', marginBottom: '1rem', fontWeight: '500',
  },
  buscador: {
    width: '100%', padding: '10px 14px', borderRadius: '8px',
    border: '1px solid #d1d5db', fontSize: '0.95rem',
    marginBottom: '1.5rem', boxSizing: 'border-box',
  },
  tableWrapper: { overflowX: 'auto', borderRadius: '10px', boxShadow: '0 1px 4px rgba(0,0,0,0.1)' },
  tabla: { width: '100%', borderCollapse: 'collapse', background: '#fff' },
  thead: { background: '#f8fafc' },
  th: { padding: '12px 16px', textAlign: 'left', fontWeight: '600', color: '#64748b', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em' },
  tr: { borderBottom: '1px solid #f1f5f9' },
  td: { padding: '14px 16px', color: '#374151', verticalAlign: 'top' },
  desc: { color: '#9ca3af', fontSize: '0.85rem', marginTop: '2px' },
  badge: { background: '#e0e7ff', color: '#4338ca', padding: '2px 10px', borderRadius: '20px', fontSize: '0.8rem' },
  stock: { fontWeight: '700', fontSize: '1rem' },
  vacio: { textAlign: 'center', padding: '3rem', color: '#9ca3af' },
  btnEditar: {
    marginRight: '8px', padding: '6px 14px', borderRadius: '6px',
    border: '1px solid #3b82f6', color: '#3b82f6', background: '#fff', cursor: 'pointer',
  },
  btnEliminar: {
    padding: '6px 14px', borderRadius: '6px',
    border: '1px solid #ef4444', color: '#ef4444', background: '#fff', cursor: 'pointer',
  },
};
