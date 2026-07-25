import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../../styles/Login.css';

function Login() {
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await axios.post('http://localhost:3001/api/usuarios/login', {
        correo,
        password
      });

      if (response.data.success) {
        navigate('/admin/dashboard'); 
      }
    } catch (err) {
      setError('Credenciales inválidas. Por favor intenta de nuevo.');
    }
  };

return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>ControlFit</h1>
          <p>Portal de Acceso y Verificación</p>
          <div className="linea-decorativa"></div>
        </div>
        
        <form className="login-form" onSubmit={handleLogin}>
          {/* Mostramos el error si existe */}
          {error && <p style={{color: '#e74c3c', marginBottom: '15px'}}>{error}</p>}
          
          <input type="email" placeholder="Correo electrónico" onChange={(e) => setCorreo(e.target.value)} required />
          <input type="password" placeholder="Contraseña" onChange={(e) => setPassword(e.target.value)} required />
          <button type="submit">Ingresar al Sistema</button>
        </form>
      </div>
    </div>
  );
}

export default Login;