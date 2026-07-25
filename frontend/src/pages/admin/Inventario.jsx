import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  Plus,
  Trash2,
  Edit,
  X,
  CheckCircle,
  Wrench,
  XCircle,
  Search,
} from "lucide-react";
import Sidebar from "../../components/Sidebar";
import "../../styles/Dashboard.css";
import "../../styles/Inventario.css";

function Inventario() {
  const [inventario, setInventario] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [mostrarModal, setMostrarModal] = useState(false);

  // Control de edición
  const [modoEdicion, setModoEdicion] = useState(false);
  const [idActualizando, setIdActualizando] = useState(null);

  // Estados del formulario
  const [nombreObjeto, setNombreObjeto] = useState("");
  const [cantidad, setCantidad] = useState(1);
  const [estado, setEstado] = useState("disponible");
  const [ultimaRevision, setUltimaRevision] = useState("");

  const cargarInventario = () => {
    axios
      .get("http://localhost:3001/api/inventario/equipos")
      .then((res) => setInventario(res.data))
      .catch((err) => console.error("Error al cargar inventario:", err));
  };

  useEffect(() => {
    cargarInventario();
  }, []);

  const abrirModalCrear = () => {
    limpiarFormulario();
    setModoEdicion(false);
    setMostrarModal(true);
  };

  const abrirModalEditar = (item) => {
    setModoEdicion(true);
    setIdActualizando(item.id);
    setNombreObjeto(item.nombre_objeto);
    setCantidad(item.cantidad);
    setEstado(item.estado ? item.estado.toLowerCase().trim() : "disponible");
    setUltimaRevision(
      item.ultima_revision ? item.ultima_revision.split("T")[0] : "",
    );
    setMostrarModal(true);
  };

  const guardarObjeto = async (e) => {
    e.preventDefault();
    try {
      let res;
      if (modoEdicion) {
        res = await axios.put(
          `http://localhost:3001/api/inventario/equipos/${idActualizando}`,
          {
            nombre_objeto: nombreObjeto,
            cantidad: parseInt(cantidad),
            estado,
            ultima_revision: ultimaRevision || null,
          },
        );
      } else {
        res = await axios.post("http://localhost:3001/api/inventario/equipos", {
          nombre_objeto: nombreObjeto,
          cantidad: parseInt(cantidad),
          estado,
          ultima_revision: ultimaRevision || null,
        });
      }

      if (res.data.success) {
        alert(res.data.mensaje);
        setMostrarModal(false);
        limpiarFormulario();
        cargarInventario();
      }
    } catch (error) {
      console.error("Error al guardar objeto:", error);
      alert("No se pudo completar la operación.");
    }
  };

  const eliminarObjeto = async (id) => {
    if (
      !window.confirm("¿Estás seguro de eliminar este objeto del inventario?")
    )
      return;
    try {
      const res = await axios.delete(
        `http://localhost:3001/api/inventario/equipos/${id}`,
      );
      if (res.data.success) {
        alert(res.data.mensaje);
        cargarInventario();
      }
    } catch (error) {
      console.error("Error al eliminar:", error);
    }
  };

  const limpiarFormulario = () => {
    setNombreObjeto("");
    setCantidad(1);
    setEstado("disponible");
    setUltimaRevision("");
    setModoEdicion(false);
    setIdActualizando(null);
  };

  const objetosFiltrados = inventario.filter((item) =>
    item.nombre_objeto.toLowerCase().includes(busqueda.toLowerCase()),
  );

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        <header className="page-header">
          <h2 className="title-highlight">Control de Inventario y Equipos</h2>
          <button className="btn-primary" onClick={abrirModalCrear}>
            <Plus size={18} /> Nuevo Objeto
          </button>
        </header>

        <section className="content-area">
          <div className="search-bar-container">
            <Search size={18} />
            <input
              type="text"
              placeholder="Buscar por nombre de objeto..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>

          <div className="table-card">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Artículo / Equipo</th>
                  <th>Stock</th>
                  <th>Estado</th>
                  <th>Última Revisión</th>
                  <th>Gestión</th>
                </tr>
              </thead>
              <tbody>
                {objetosFiltrados.length > 0 ? (
                  objetosFiltrados.map((item) => {
                    const estadoLower = (item.estado || "")
                      .toLowerCase()
                      .trim();
                    const esDisponible = estadoLower === "disponible";
                    const esMantenimiento = estadoLower === "mantenimiento";
                    const esFueraServicio = estadoLower === "fuera_servicio";

                    return (
                      <tr key={item.id}>
                        <td>
                          <span className="item-name">
                            {item.nombre_objeto}
                          </span>
                        </td>
                        <td>{item.cantidad}</td>
                        <td>
                          <div className="status-container">
                            {esDisponible && (
                              <span
                                className="badge-icon badge-success"
                                title="Disponible"
                              >
                                <CheckCircle size={18} />
                              </span>
                            )}

                            {esMantenimiento && (
                              <span
                                className="badge-icon badge-warning"
                                title="Mantenimiento"
                              >
                                <Wrench size={18} />
                              </span>
                            )}

                            {esFueraServicio && (
                              <span
                                className="badge-icon badge-danger"
                                title="Fuera de Servicio"
                              >
                                <XCircle size={18} />
                              </span>
                            )}

                            {!esDisponible &&
                              !esMantenimiento &&
                              !esFueraServicio && (
                                <span
                                  className="badge-icon badge-neutral"
                                  title={item.estado || "Sin definir"}
                                >
                                  {item.estado || "?"}
                                </span>
                              )}
                          </div>
                        </td>
                        <td>
                          {item.ultima_revision
                            ? item.ultima_revision.split("T")[0]
                            : "Sin revisión"}
                        </td>
                        <td>
                          <div className="actions-wrapper">
                            <button
                              className="btn-action"
                              onClick={() => abrirModalEditar(item)}
                              title="Editar"
                            >
                              <Edit size={16} />
                            </button>
                            <button
                              className="btn-action btn-delete"
                              onClick={() => eliminarObjeto(item.id)}
                              title="Eliminar"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="5" className="no-data">
                      No hay objetos registrados en el inventario.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {/* MODAL PARA CREAR / EDITAR OBJETO */}
      {mostrarModal && (
        <div className="modal-overlay">
          <div className="modal-box">
            <div className="modal-header">
              <h3>{modoEdicion ? "Editar Objeto" : "Registrar Objeto"}</h3>
              <button
                className="btn-close"
                onClick={() => setMostrarModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={guardarObjeto} className="form-body">
              <div>
                <label className="form-label">Nombre del Objeto</label>
                <input
                  type="text"
                  value={nombreObjeto}
                  onChange={(e) => setNombreObjeto(e.target.value)}
                  placeholder="Ej. Mancuerna 20kg"
                  required
                />
              </div>

              <div>
                <label className="form-label">Cantidad</label>
                <input
                  type="number"
                  min="1"
                  value={cantidad}
                  onChange={(e) => setCantidad(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="form-label">Estado</label>
                <select
                  value={estado}
                  onChange={(e) => setEstado(e.target.value)}
                >
                  <option value="disponible">Disponible</option>
                  <option value="mantenimiento">Mantenimiento</option>
                  <option value="fuera_servicio">Fuera de Servicio</option>
                </select>
              </div>

              <div>
                <label className="form-label">Última Revisión</label>
                <input
                  type="date"
                  value={ultimaRevision}
                  onChange={(e) => setUltimaRevision(e.target.value)}
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setMostrarModal(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-primary">
                  {modoEdicion ? "Actualizar Cambios" : "Guardar Objeto"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Inventario;
