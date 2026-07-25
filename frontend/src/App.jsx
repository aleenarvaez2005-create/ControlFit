import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/admin/Login'; 
import Dashboard from './pages/admin/Dashboard';
import Usuarios from './pages/admin/Usuarios';
import Inventario from './pages/admin/Inventario';
import Reportes from './pages/admin/Reportes';

function App() {
  return (
    <Router>
      <Routes>
        {/* Ruta principal */}
        <Route path="/" element={<Login />} />
        
        {/* Rutas del Panel de Administración */}
        <Route path="/admin/dashboard" element={<Dashboard />} />
        {/* Agrega estas rutas para que el Sidebar no falle al navegar */}
        { <Route path="/admin/usuarios" element={<Usuarios />} /> }
        { <Route path="/admin/inventario" element={<Inventario />} /> }
        { <Route path="/admin/reportes" element={<Reportes />} /> }
        
        {/* Redirección de seguridad */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;