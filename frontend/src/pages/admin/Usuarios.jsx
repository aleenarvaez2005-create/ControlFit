import React, { useEffect, useState } from "react";
import axios from "axios";
import { UserPlus, X, Edit, Trash, Eye, Search, User, Mail, Phone, CreditCard, Calendar, ShieldCheck, Clock } from "lucide-react";
import Sidebar from "../../components/Sidebar";
import "../../styles/Usuarios.css";

function Usuarios() {
  const [socios, setSocios] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [socioSeleccionado, setSocioSeleccionado] = useState(null);
  const [socioEdicion, setSocioEdicion] = useState(null);
  
  const [nuevoSocio, setNuevoSocio] = useState({ 
    nombre: "", 
    apellido: "", 
    email: "", 
    telefono: "", 
    tipo_membresia: "mensual", 
    estado: "activo",
    created_at: new Date().toISOString().split("T")[0]
  });

  useEffect(() => {
    fetchSocios();
  }, []);

  const fetchSocios = () => {
    axios.get("http://localhost:3001/api/socios")
      .then((res) => setSocios(res.data))
      .catch((err) => console.error(err));
  };

  const handleCrearSocio = async (e) => {
    e.preventDefault();
    const fechaRegistro = new Date(nuevoSocio.created_at);
    const dias = nuevoSocio.tipo_membresia === "anual" ? 365 : 30;
    const fechaVencimiento = new Date(fechaRegistro);
    fechaVencimiento.setDate(fechaRegistro.getDate() + dias);

    const dataAEnviar = {
      ...nuevoSocio,
      fecha_vencimiento: fechaVencimiento.toISOString().split("T")[0],
      created_at: fechaRegistro.toISOString().split("T")[0]
    };

    try {
      await axios.post("http://localhost:3001/api/socios/add", dataAEnviar);
      setShowModal(false);
      fetchSocios();
    } catch (error) {
      alert("Error al guardar socio");
    }
  };

  const handleGuardarEdicion = async () => {
    try {
      await axios.post(`http://localhost:3001/api/socios/update/${socioEdicion.id}`, socioEdicion);
      setSocioEdicion(null);
      fetchSocios();
    } catch (err) {
      alert("Error al actualizar");
    }
  };

  const toggleEstado = async (socio) => {
    const nuevoEstado = socio.estado === 'activo' ? 'inactivo' : 'activo';
    const confirmar = window.confirm(`¿Seguro que deseas ${nuevoEstado === 'inactivo' ? 'desactivar' : 'reactivar'} a este socio?`);
    if (confirmar) {
      try {
        await axios.post(`http://localhost:3001/api/socios/update/${socio.id}`, { ...socio, estado: nuevoEstado });
        fetchSocios();
      } catch (err) {
        alert("Error al cambiar estado");
      }
    }
  };

  const sociosFiltrados = socios.filter((s) => 
    s.nombre.toLowerCase().includes(busqueda.toLowerCase()) || 
    s.apellido.toLowerCase().includes(busqueda.toLowerCase())
  );

  const sociosOrdenados = [...sociosFiltrados].sort((a, b) => (a.estado === b.estado ? 0 : a.estado === 'activo' ? -1 : 1));

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <header className="page-header">
          <h2 className="title-highlight">Gestión de Socios</h2>
          <button className="btn-primary" onClick={() => setShowModal(true)}>
            <UserPlus size={18} /> Nuevo Socio
          </button>
        </header>

        <div className="search-bar-container">
          <Search size={20} />
          <input 
            placeholder="Buscar por nombre o apellido..." 
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <section className="table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th style={{ width: "40%", textAlign: "left" }}>Socio</th>
                <th style={{ width: "30%", textAlign: "left" }}>Vencimiento</th>
                <th style={{ width: "30%", textAlign: "center" }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {sociosOrdenados.map((s) => (
                <tr key={s.id} style={{ color: s.estado === 'inactivo' ? '#ef4444' : 'inherit' }}>
                  <td style={{ fontWeight: "700", textAlign: "left" }}>{s.nombre} {s.apellido}</td>
                  <td style={{ textAlign: "left" }}>{new Date(s.fecha_vencimiento).toLocaleDateString('es-ES')}</td>
                  <td>
                    <div style={{ display: "flex", justifyContent: "center", gap: "6px" }}>
                      <button className="btn-action" onClick={() => setSocioSeleccionado(s)}><Eye size={16} /></button>
                      <button className="btn-action" onClick={() => setSocioEdicion(s)}><Edit size={16} /></button>
                      <button className="btn-action" onClick={() => toggleEstado(s)} style={{ color: s.estado === 'activo' ? '#ef4444' : '#22c55e' }}>
                        {s.estado === 'activo' ? <Trash size={16} /> : <UserPlus size={16} />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {showModal && (
          <div className="modal-overlay">
            <form className="modal-box" onSubmit={handleCrearSocio}>
              <div className="modal-header">
                <h3 className="title-highlight" style={{ fontSize: "18px", margin: 0 }}>Registrar Socio</h3>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}><X size={20} /></button>
              </div>
              <div className="form-body">
                <div>
                  <label className="form-label">Nombre</label>
                  <input placeholder="Ej. Juan" required onChange={(e) => setNuevoSocio({...nuevoSocio, nombre: e.target.value})} />
                </div>
                <div>
                  <label className="form-label">Apellido</label>
                  <input placeholder="Ej. Pérez" required onChange={(e) => setNuevoSocio({...nuevoSocio, apellido: e.target.value})} />
                </div>
                <div>
                  <label className="form-label">Correo Electrónico</label>
                  <input placeholder="Ej. juan.perez@email.com" type="email" onChange={(e) => setNuevoSocio({...nuevoSocio, email: e.target.value})} />
                </div>
                <div>
                  <label className="form-label">Teléfono</label>
                  <input placeholder="Ej. 5551234567" onChange={(e) => setNuevoSocio({...nuevoSocio, telefono: e.target.value})} />
                </div>
                <div>
                  <label className="form-label">Tipo de Membresía</label>
                  <select onChange={(e) => setNuevoSocio({...nuevoSocio, tipo_membresia: e.target.value})}>
                    <option value="mensual">Mensual</option>
                    <option value="anual">Anual</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">Fecha de Registro</label>
                  <input type="date" defaultValue={nuevoSocio.created_at} onChange={(e) => setNuevoSocio({...nuevoSocio, created_at: e.target.value})} />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancelar</button>
                <button type="submit" className="btn-primary">Guardar Socio</button>
              </div>
            </form>
          </div>
        )}

        {socioSeleccionado && (
          <div className="modal-overlay">
            <div className="modal-box" style={{ width: "480px" }}>
              <div className="modal-header">
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "10px",
                    backgroundColor: "rgba(2, 132, 199, 0.1)",
                    color: "#0284c7",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}>
                    <User size={20} />
                  </div>
                  <div>
                    <h3 className="title-highlight" style={{ fontSize: "17px", margin: 0 }}>Detalles del Socio</h3>
                    <p style={{ fontSize: "12px", color: "#64748b", margin: 0 }}>Información general y membresía</p>
                  </div>
                </div>
                <button type="button" className="btn-close" onClick={() => setSocioSeleccionado(null)}><X size={20} /></button>
              </div>
              
              <div className="form-body" style={{ gap: "12px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", backgroundColor: "#f8fafc", borderRadius: "10px", border: "1px solid #f1f5f9" }}>
                  <span style={{ fontSize: "13px", color: "#64748b", display: "flex", alignItems: "center", gap: "8px", fontWeight: "600" }}>
                    <User size={15} color="#0284c7" /> Nombre Completo:
                  </span>
                  <span style={{ fontSize: "14px", color: "#1e293b", fontWeight: "700" }}>{socioSeleccionado.nombre} {socioSeleccionado.apellido}</span>
                </div>

                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", backgroundColor: "#f8fafc", borderRadius: "10px", border: "1px solid #f1f5f9" }}>
                  <span style={{ fontSize: "13px", color: "#64748b", display: "flex", alignItems: "center", gap: "8px", fontWeight: "600" }}>
                    <Mail size={15} color="#0284c7" /> Correo Electrónico:
                  </span>
                  <span style={{ fontSize: "14px", color: "#1e293b", fontWeight: "500" }}>{socioSeleccionado.email || 'No registrado'}</span>
                </div>

                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", backgroundColor: "#f8fafc", borderRadius: "10px", border: "1px solid #f1f5f9" }}>
                  <span style={{ fontSize: "13px", color: "#64748b", display: "flex", alignItems: "center", gap: "8px", fontWeight: "600" }}>
                    <Phone size={15} color="#0284c7" /> Teléfono:
                  </span>
                  <span style={{ fontSize: "14px", color: "#1e293b", fontWeight: "500" }}>{socioSeleccionado.telefono || 'N/A'}</span>
                </div>

                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", backgroundColor: "#f8fafc", borderRadius: "10px", border: "1px solid #f1f5f9" }}>
                  <span style={{ fontSize: "13px", color: "#64748b", display: "flex", alignItems: "center", gap: "8px", fontWeight: "600" }}>
                    <CreditCard size={15} color="#0284c7" /> Tipo de Membresía:
                  </span>
                  <span style={{ fontSize: "13px", textTransform: "capitalize", fontWeight: "700", backgroundColor: "rgba(2, 132, 199, 0.1)", color: "#0284c7", padding: "4px 10px", borderRadius: "6px" }}>
                    {socioSeleccionado.tipo_membresia}
                  </span>
                </div>

                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", backgroundColor: "#f8fafc", borderRadius: "10px", border: "1px solid #f1f5f9" }}>
                  <span style={{ fontSize: "13px", color: "#64748b", display: "flex", alignItems: "center", gap: "8px", fontWeight: "600" }}>
                    <ShieldCheck size={15} color="#0284c7" /> Estado Actual:
                  </span>
                  <span style={{ 
                    fontSize: "13px", 
                    textTransform: "capitalize", 
                    fontWeight: "700", 
                    backgroundColor: socioSeleccionado.estado === 'activo' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                    color: socioSeleccionado.estado === 'activo' ? '#16a34a' : '#dc2626',
                    padding: "4px 10px", 
                    borderRadius: "6px" 
                  }}>
                    {socioSeleccionado.estado}
                  </span>
                </div>

                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", backgroundColor: "#f8fafc", borderRadius: "10px", border: "1px solid #f1f5f9" }}>
                  <span style={{ fontSize: "13px", color: "#64748b", display: "flex", alignItems: "center", gap: "8px", fontWeight: "600" }}>
                    <Calendar size={15} color="#0284c7" /> Fecha de Inscripción:
                  </span>
                  <span style={{ fontSize: "14px", color: "#1e293b", fontWeight: "500" }}>{new Date(socioSeleccionado.created_at || Date.now()).toLocaleDateString('es-ES')}</span>
                </div>

                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", backgroundColor: "#f8fafc", borderRadius: "10px", border: "1px solid #f1f5f9" }}>
                  <span style={{ fontSize: "13px", color: "#64748b", display: "flex", alignItems: "center", gap: "8px", fontWeight: "600" }}>
                    <Clock size={15} color="#0284c7" /> Fecha de Vencimiento:
                  </span>
                  <span style={{ fontSize: "14px", color: "#1e293b", fontWeight: "500" }}>{new Date(socioSeleccionado.fecha_vencimiento).toLocaleDateString('es-ES')}</span>
                </div>
              </div>

              <div className="modal-actions" style={{ marginTop: "8px" }}>
                <button type="button" className="btn-primary" style={{ width: "100%" }} onClick={() => setSocioSeleccionado(null)}>Cerrar</button>
              </div>
            </div>
          </div>
        )}

        {socioEdicion && (
          <div className="modal-overlay">
            <div className="modal-box">
              <div className="modal-header">
                <h3 className="title-highlight" style={{ fontSize: "18px", margin: 0 }}>Editar Socio</h3>
                <button type="button" className="btn-close" onClick={() => setSocioEdicion(null)}><X size={20} /></button>
              </div>
              <div className="form-body">
                <div>
                  <label className="form-label">Nombre</label>
                  <input value={socioEdicion.nombre} onChange={(e) => setSocioEdicion({...socioEdicion, nombre: e.target.value})} />
                </div>
                <div>
                  <label className="form-label">Apellido</label>
                  <input value={socioEdicion.apellido} onChange={(e) => setSocionEdicion({...socioEdicion, apellido: e.target.value})} />
                </div>
                <div>
                  <label className="form-label">Correo Electrónico</label>
                  <input value={socioEdicion.email} onChange={(e) => setSocioEdicion({...socioEdicion, email: e.target.value})} />
                </div>
                <div>
                  <label className="form-label">Teléfono</label>
                  <input value={socioEdicion.telefono} onChange={(e) => setSocioEdicion({...socioEdicion, telefono: e.target.value})} />
                </div>
                <div>
                  <label className="form-label">Tipo de Membresía</label>
                  <select value={socioEdicion.tipo_membresia} onChange={(e) => setSocioEdicion({...socioEdicion, tipo_membresia: e.target.value})}>
                    <option value="mensual">Mensual</option>
                    <option value="anual">Anual</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">Fecha de Vencimiento</label>
                  <input type="date" value={socioEdicion.fecha_vencimiento ? socioEdicion.fecha_vencimiento.split('T')[0] : ''} onChange={(e) => setSocioEdicion({...socioEdicion, fecha_vencimiento: e.target.value})} />
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setSocioEdicion(null)}>Cancelar</button>
                <button type="button" className="btn-primary" onClick={handleGuardarEdicion}>Guardar Cambios</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default Usuarios;