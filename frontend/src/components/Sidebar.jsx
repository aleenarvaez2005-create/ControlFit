import { useNavigate, useLocation } from 'react-router-dom';
import '../styles/Sidebar.css';

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <aside className="sidebar">
      <div className="sidebar-container">
        <div className="sidebar-content">
          <div className="logo-container">
            <h2>ControlFit</h2>
            <div className="divider"></div>
          </div>
          
          <nav className="menu-nav">
            <ul>
              <li className={isActive('/admin/dashboard')} onClick={() => navigate('/admin/dashboard')}>
                <span>📊</span> Inicio
              </li>
              <li className={isActive('/admin/usuarios')} onClick={() => navigate('/admin/usuarios')}>
                <span>👥</span> Usuarios
              </li>
              <li className={isActive('/admin/inventario')} onClick={() => navigate('/admin/inventario')}>
                <span>📦</span> Inventario
              </li>
              <li className={isActive('/admin/reportes')} onClick={() => navigate('/admin/reportes')}>
                <span>📈</span> Reportes
              </li>
            </ul>
          </nav>
        </div>

        <div className="sidebar-footer">
          <button className="btn-logout" onClick={() => navigate('/')}>
            Cerrar Sesión
          </button>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;