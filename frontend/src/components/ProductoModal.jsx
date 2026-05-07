import { useState, useEffect } from 'react';

export default function ProductoModal({ producto, categorias, onClose, onGuardar }) {
  const [form, setForm] = useState({
    nombre: '',
    descripcion: '',
    precio: '',
    stock: '',
    categoria_id: '',
  });
  const [errores, setErrores] = useState({});

  useEffect(() => {
    if (producto) {
      setForm({
        nombre: producto.nombre || '',
        descripcion: producto.descripcion || '',
        precio: producto.precio || '',
        stock: producto.stock || '',
        categoria_id: producto.categoria_id || '',
      });
    }
  }, [producto]);

  const validar = () => {
    const e = {};
    if (!form.nombre.trim()) e.nombre = 'El nombre es obligatorio';
    if (!form.precio || isNaN(form.precio) || Number(form.precio) <= 0) e.precio = 'Ingresa un precio válido';
    if (form.stock === '' || isNaN(form.stock) || Number(form.stock) < 0) e.stock = 'Ingresa un stock válido';
    setErrores(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validar()) return;
    onGuardar({
      ...form,
      precio: Number(form.precio),
      stock: Number(form.stock),
      categoria_id: form.categoria_id || null,
    });
  };

  const campo = (label, name, type = 'text') => (
    <div style={styles.campo}>
      <label style={styles.label}>{label}</label>
      <input
        type={type}
        value={form[name]}
        onChange={(e) => setForm({ ...form, [name]: e.target.value })}
        style={{ ...styles.input, ...(errores[name] ? styles.inputError : {}) }}
      />
      {errores[name] && <span style={styles.error}>{errores[name]}</span>}
    </div>
  );

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <h2 style={styles.titulo}>{producto ? 'Editar Producto' : 'Nuevo Producto'}</h2>
        <form onSubmit={handleSubmit}>
          {campo('Nombre *', 'nombre')}
          {campo('Descripción', 'descripcion')}
          {campo('Precio *', 'precio', 'number')}
          {campo('Stock *', 'stock', 'number')}
          <div style={styles.campo}>
            <label style={styles.label}>Categoría</label>
            <select
              value={form.categoria_id}
              onChange={(e) => setForm({ ...form, categoria_id: e.target.value })}
              style={styles.input}
            >
              <option value="">Sin categoría</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
          </div>
          <div style={styles.botones}>
            <button type="button" onClick={onClose} style={styles.btnCancelar}>Cancelar</button>
            <button type="submit" style={styles.btnGuardar}>Guardar</button>
          </div>
        </form>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100,
  },
  modal: {
    background: '#fff', borderRadius: '10px', padding: '2rem',
    width: '100%', maxWidth: '480px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
  },
  titulo: { marginBottom: '1.5rem', color: '#1e293b', fontSize: '1.3rem' },
  campo: { marginBottom: '1rem' },
  label: { display: 'block', marginBottom: '4px', fontWeight: '500', color: '#374151', fontSize: '0.9rem' },
  input: {
    width: '100%', padding: '8px 12px', border: '1px solid #d1d5db',
    borderRadius: '6px', fontSize: '0.95rem', boxSizing: 'border-box',
  },
  inputError: { borderColor: '#ef4444' },
  error: { color: '#ef4444', fontSize: '0.8rem', marginTop: '2px', display: 'block' },
  botones: { display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' },
  btnCancelar: {
    padding: '8px 20px', borderRadius: '6px', border: '1px solid #d1d5db',
    background: '#fff', cursor: 'pointer', fontWeight: '500',
  },
  btnGuardar: {
    padding: '8px 20px', borderRadius: '6px', border: 'none',
    background: '#3b82f6', color: '#fff', cursor: 'pointer', fontWeight: '500',
  },
};
