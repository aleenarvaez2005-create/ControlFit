import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Search, Bell, CheckCircle, History, X, Users, UserX, Clock, ShieldCheck, CreditCard } from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import '../../styles/Dashboard.css';

function Dashboard() {
  const [data, setData] = useState({ 
    stats: { activos: 0, inactivos: 0, proximos_vencer: 0 }, 
    alertas: [] 
  });
  const [busqueda, setBusqueda] = useState("");
  
  // Estados del Formulario Modal de Pago
  const [socioSeleccionado, setSocioSeleccionado] = useState(null);
  const [tipoMembresia, setTipoMembresia] = useState("Mensual");
  const [monto, setMonto] = useState("500");
  const [metodoPago, setMetodoPago] = useState("Efectivo");

  // Estados del Modal de Historial
  const [mostrarHistorialModal, setMostrarHistorialModal] = useState(false);
  const [historialPagos, setHistorialPagos] = useState([]);

  const cargarDatos = () => {
    axios.get('http://localhost:3001/api/dashboard/resumen')
      .then(res => setData(res.data))
      .catch(err => console.error("Error al cargar datos:", err));
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const enviarAvisoCorreo = async (socio) => {
    try {
      const res = await axios.post('http://localhost:3001/api/dashboard/enviar-aviso', socio);
      alert(res.data.mensaje);
    } catch (error) {
      console.error("Error al enviar aviso:", error);
      alert("Fallo al conectar con el servicio de correo.");
    }
  };

  const abrirFormularioPago = (socio) => {
    setSocioSeleccionado(socio);
    setTipoMembresia("Mensual");
    setMonto("500");
    setMetodoPago("Efectivo");
  };

  const handleTipoMembresiaChange = (e) => {
    const tipo = e.target.value;
    setTipoMembresia(tipo);
    if (tipo === 'Anual') {
      setMonto("5000");
    } else {
      setMonto("500");
    }
  };

  const confirmarPago = async (e) => {
    e.preventDefault();
    if (!socioSeleccionado) return;

    try {
      const res = await axios.post('http://localhost:3001/api/dashboard/registrar-pago', {
        socio_id: socioSeleccionado.id,
        monto: parseFloat(monto),
        tipo_membresia: tipoMembresia,
        metodo_pago: metodoPago
      });

      if (res.data.success) {
        alert(res.data.mensaje);
        setSocioSeleccionado(null);
        cargarDatos();
        abrirHistorial(); 
      }
    } catch (error) {
      console.error("Error al registrar pago:", error);
      const mensajeError = error.response?.data?.error || "Error al procesar el pago en el servidor.";
      alert(mensajeError);
    }
  };

  const abrirHistorial = async () => {
    try {
      const res = await axios.get('http://localhost:3001/api/dashboard/historial-pagos');
      setHistorialPagos(res.data);
      setMostrarHistorialModal(true);
    } catch (error) {
      console.error("Error al cargar historial:", error);
      alert("No se pudo obtener el historial de pagos.");
    }
  };

  const confirmarEfectivoPendiente = async (pagoId) => {
    try {
      const res = await axios.post(`http://localhost:3001/api/dashboard/confirmar-efectivo/${pagoId}`);
      if (res.data.success) {
        alert(res.data.mensaje);
        abrirHistorial(); 
        cargarDatos();    
      }
    } catch (error) {
      console.error("Error al confirmar pago:", error);
      alert("No se pudo confirmar el pago.");
    }
  };

  const alertasFiltradas = data.alertas
    .filter(s => `${s.nombre} ${s.apellido}`.toLowerCase().includes(busqueda.toLowerCase()))
    .sort((a, b) => new Date(a.fecha_vencimiento) - new Date(b.fecha_vencimiento));

  return (
    <div className="dashboard-container">
      <Sidebar />
      <main className="main-content">
        <header className="top-bar">
          <div className="top-bar-title-wrapper">
            <h2>Resumen Ejecutivo</h2>
            <p className="top-bar-subtitle">Panel de control y administración general</p>
          </div>
          <div className="top-bar-actions">
            <button 
              onClick={abrirHistorial} 
              className="btn-icon-modern aviso"
              style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 18px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: '600', boxShadow: '0 4px 12px rgba(37, 99, 235, 0.2)' }}
            >
              <History size={18} /> Historial de Pagos
            </button>
            <div className="user-profile-pill">
              <div className="user-avatar-badge">CF</div>
              <span>Admin ControlFit</span>
            </div>
          </div>
        </header>

        <section className="content-area">
          <div className="welcome-card-modern">
            <div className="welcome-glow"></div>
            <div>
              <span className="welcome-badge">Sistema Activo</span>
              <h3>Bienvenido a ControlFit</h3>
              <p>Monitoreo inteligente y en tiempo real del rendimiento y estado del gimnasio.</p>
            </div>
            <div className="welcome-icon-container">
              <ShieldCheck size={36} color="#2563eb" />
            </div>
          </div>
          
          <div className="stats-grid">
            <div className="stat-card modern-stat card-blue">
              <div className="stat-card-header">
                <span className="stat-title">Socios Activos</span>
                <div className="stat-icon-wrapper bg-blue-soft">
                  <Users size={20} />
                </div>
              </div>
              <div className="stat-body">
                <p className="number">{data.stats.activos}</p>
                <span className="stat-trend positive">En regla actualmente</span>
              </div>
            </div>

            <div className="stat-card modern-stat card-dark">
              <div className="stat-card-header">
                <span className="stat-title">Socios Inactivos</span>
                <div className="stat-icon-wrapper bg-dark-soft">
                  <UserX size={20} />
                </div>
              </div>
              <div className="stat-body">
                <p className="number">{data.stats.inactivos}</p>
                <span className="stat-trend neutral">Requieren seguimiento</span>
              </div>
            </div>

            <div className="stat-card modern-stat card-amber">
              <div className="stat-card-header">
                <span className="stat-title">Próximos a Vencer</span>
                <div className="stat-icon-wrapper bg-amber-soft">
                  <Clock size={20} />
                </div>
              </div>
              <div className="stat-body">
                <p className="number">{data.stats.proximos_vencer}</p>
                <span className="stat-trend warning">Vencen en los próximos 5 días</span>
              </div>
            </div>
          </div>

          <div className="alertas-section-modern">
            <div className="section-header-flex">
              <div>
                <h3>Socios próximos a vencer</h3>
                <p className="section-subtext">Gestión rápida de notificaciones y renovaciones de membresía</p>
              </div>
              <div className="search-bar-modern">
                <Search size={18} className="search-icon-input" />
                <input 
                  placeholder="Buscar por nombre o apellido..." 
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                />
              </div>
            </div>

            <div className="table-container-modern">
              <table className="alert-table-modern">
                <thead>
                  <tr>
                    <th>Nombre del Socio</th>
                    <th>Fecha de Vencimiento</th>
                    <th className="text-center-col">Acciones Rápidas</th>
                  </tr>
                </thead>
                <tbody>
                  {alertasFiltradas.length > 0 ? (
                    alertasFiltradas.map(socio => (
                      <tr key={socio.id}>
                        <td>
                          <div className="socio-info-cell">
                            <div className="socio-avatar-initials">
                              {socio.nombre.charAt(0)}{socio.apellido.charAt(0)}
                            </div>
                            <span className="socio-full-name">{socio.nombre} {socio.apellido}</span>
                          </div>
                        </td>
                        <td>
                          <span className="date-badge-pill">
                            {socio.fecha_vencimiento.split('T')[0]}
                          </span>
                        </td>
                        <td className="text-center-col">
                          <div className="actions-flex-center">
                            <button className="btn-icon-modern aviso" title="Enviar Aviso por Correo" onClick={() => enviarAvisoCorreo(socio)}>
                              <Bell size={16} /> Enviar Aviso
                            </button>
                            <button className="btn-icon-modern pago" title="Registrar Pago" onClick={() => abrirFormularioPago(socio)}>
                              <CheckCircle size={16} /> Cobrar
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="3" className="no-data-modern">
                        <div className="empty-state-content">
                          <Users size={32} className="empty-state-icon" />
                          <p>No hay resultados encontrados en esta búsqueda.</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>

      {/* MODAL DE REGISTRO DE PAGO */}
      {socioSeleccionado && (
        <div className="modal-backdrop-blur">
          <div className="modal-card-container">
            <div className="modal-header-clean">
              <div className="modal-title-group">
                <div style={{ width: '38px', height: '38px', borderRadius: '10px', background: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <CreditCard size={20} />
                </div>
                <div>
                  <h3>Registrar Pago</h3>
                  <p>Actualización de cuota de socio</p>
                </div>
              </div>
              <button className="modal-close-btn" onClick={() => setSocioSeleccionado(null)}>
                <X size={18} />
              </button>
            </div>
            
            <div className="socio-target-banner">
              Socio seleccionado:
              <strong>{socioSeleccionado.nombre} {socioSeleccionado.apellido}</strong>
            </div>
            
            <form onSubmit={confirmarPago} className="modal-form-grid">
              <div className="form-group-modern">
                <label>Tipo de Membresía</label>
                <select value={tipoMembresia} onChange={handleTipoMembresiaChange} className="form-select-modern">
                  <option value="Mensual">Mensual (30 días)</option>
                  <option value="Anual">Anual (365 días)</option>
                </select>
              </div>

              <div className="form-group-modern">
                <label>Monto a Pagar ($)</label>
                <input 
                  type="number" 
                  value={monto} 
                  onChange={(e) => setMonto(e.target.value)} 
                  required 
                  className="form-input-modern"
                />
              </div>

              <div className="form-group-modern">
                <label>Método de Pago</label>
                <select value={metodoPago} onChange={(e) => setMetodoPago(e.target.value)} className="form-select-modern">
                  <option value="Efectivo">Efectivo (Quedará Pendiente)</option>
                  <option value="Tarjeta">Tarjeta (Pagado con éxito)</option>
                </select>
              </div>

              <div className="modal-footer-buttons">
                <button type="button" className="btn-secondary-modern" onClick={() => setSocioSeleccionado(null)}>
                  Cancelar
                </button>
                <button type="submit" className="btn-primary-modern">
                  Procesar Pago
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE HISTORIAL DE PAGOS - INTOCABLE EN SU ESTRUCTURA Y DISEÑO */}
      {mostrarHistorialModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(15, 23, 42, 0.75)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' }}>
          <div style={{ background: '#1e293b', padding: '28px', borderRadius: '16px', width: '820px', maxHeight: '80vh', overflow: 'hidden', color: '#fff', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.5)', border: '1px solid #334155', display: 'flex', flexDirection: 'column' }}>
            
            {/* Header del Modal */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid #334155' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <History size={22} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '700', color: '#f8fafc' }}>Historial de Pagos</h3>
                  <p style={{ margin: 0, fontSize: '13px', color: '#94a3b8' }}>Listado general de transacciones registradas</p>
                </div>
              </div>
              <button 
                onClick={() => setMostrarHistorialModal(false)}
                style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '6px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Tabla de Historial */}
            <div style={{ overflowY: 'auto', borderRadius: '10px', border: '1px solid #334155' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ backgroundColor: '#0f172a', borderBottom: '1px solid #334155' }}>
                    <th style={{ padding: '14px 16px', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#94a3b8' }}>Socio</th>
                    <th style={{ padding: '14px 16px', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#94a3b8' }}>Monto</th>
                    <th style={{ padding: '14px 16px', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#94a3b8' }}>Método</th>
                    <th style={{ padding: '14px 16px', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#94a3b8', textAlign: 'center' }}>Estado</th>
                    <th style={{ padding: '14px 16px', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#94a3b8', textAlign: 'center' }}>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {historialPagos.length > 0 ? (
                    historialPagos.map((p, idx) => (
                      <tr key={p.id} style={{ borderBottom: idx === historialPagos.length - 1 ? 'none' : '1px solid #334155', backgroundColor: idx % 2 === 0 ? 'transparent' : 'rgba(255, 255, 255, 0.02)' }}>
                        <td style={{ padding: '14px 16px', color: '#f8fafc', fontWeight: '600', fontSize: '14px' }}>
                          {p.nombre} {p.apellido}
                        </td>
                        <td style={{ padding: '14px 16px', color: '#38bdf8', fontWeight: '700', fontSize: '14px' }}>
                          ${p.monto}
                        </td>
                        <td style={{ padding: '14px 16px', color: '#cbd5e1', fontSize: '13px' }}>
                          <span style={{ display: 'inline-block', backgroundColor: 'rgba(255, 255, 255, 0.05)', padding: '4px 10px', borderRadius: '6px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                            {p.metodo_pago}
                          </span>
                        </td>
                        <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                          <span style={{ 
                            display: 'inline-block',
                            padding: '4px 12px', 
                            borderRadius: '20px', 
                            fontSize: '12px', 
                            fontWeight: '700',
                            backgroundColor: p.estado === 'Pagado con éxito' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                            color: p.estado === 'Pagado con éxito' ? '#4ade80' : '#fbbf24',
                            border: p.estado === 'Pagado con éxito' ? '1px solid rgba(34, 197, 94, 0.3)' : '1px solid rgba(245, 158, 11, 0.3)'
                          }}>
                            {p.estado || 'Pendiente'}
                          </span>
                        </td>
                        <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                          {p.estado === 'Pendiente' ? (
                            <button 
                              onClick={() => confirmarEfectivoPendiente(p.id)}
                              style={{ 
                                padding: '6px 14px', 
                                background: 'linear-gradient(135deg, #f59e0b, #d97706)', 
                                color: '#fff', 
                                border: 'none', 
                                borderRadius: '6px', 
                                cursor: 'pointer', 
                                fontSize: '12px', 
                                fontWeight: '700',
                                boxShadow: '0 2px 4px rgba(217, 119, 6, 0.2)'
                              }}
                            >
                              Confirmar Efectivo
                            </button>
                          ) : (
                            <span style={{ 
                              display: 'inline-flex', 
                              alignItems: 'center', 
                              gap: '4px',
                              color: '#34d399', 
                              fontSize: '12px', 
                              fontWeight: '600',
                              backgroundColor: 'rgba(52, 211, 153, 0.1)',
                              padding: '4px 10px',
                              borderRadius: '6px'
                            }}>
                              <CheckCircle size={14} /> Completado
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" style={{ textAlign: 'center', padding: '30px', color: '#94a3b8', fontSize: '14px' }}>
                        No hay pagos registrados aún.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Footer del Modal */}
            <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
              <button 
                onClick={() => setMostrarHistorialModal(false)}
                style={{ padding: '8px 20px', backgroundColor: '#334155', color: '#f8fafc', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', fontSize: '13px' }}
              >
                Cerrar
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;