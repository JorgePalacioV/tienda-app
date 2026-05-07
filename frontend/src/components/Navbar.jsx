import { Link, useLocation } from 'react-router-dom';

export default function Navbar() {
  const { pathname } = useLocation();

  const link = (to, label) => (
    <Link
      to={to}
      style={{
        ...styles.link,
        ...(pathname === to ? styles.active : {}),
      }}
    >
      {label}
    </Link>
  );

  return (
    <nav style={styles.nav}>
      <span style={styles.brand}>🛒 Tienda App</span>
      <div style={styles.links}>
        {link('/', 'Productos')}
        {link('/ventas', 'Ventas')}
      </div>
    </nav>
  );
}

const styles = {
  nav: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    background: '#1e293b',
    padding: '0 2rem',
    height: '60px',
  },
  brand: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: '1.2rem',
  },
  links: {
    display: 'flex',
    gap: '1.5rem',
  },
  link: {
    color: '#94a3b8',
    textDecoration: 'none',
    fontWeight: '500',
    padding: '4px 0',
    borderBottom: '2px solid transparent',
  },
  active: {
    color: '#fff',
    borderBottom: '2px solid #3b82f6',
  },
};
