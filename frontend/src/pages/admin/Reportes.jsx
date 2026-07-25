import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart3,
  Users,
  Package,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import Sidebar from "../../components/Sidebar";
import "../../styles/Reportes.css";

function Reportes() {
  const [estadisticas, setEstadisticas] = useState({
    totalUsuarios: 0,
    usuariosActivos: 0,
    usuariosInactivos: 0,
    totalInventario: 0,
    equiposDisponibles: 0,
    equiposMantenimiento: 0,
    equiposDanados: 0,
    ultimaActualizacion: "--:--:--",
  });

  const [sincronizando, setSincronizando] = useState(false);

  const cargarDatosBD = (esAutomatico = false) => {
    if (!esAutomatico) setSincronizando(true);
    axios
      .get("http://localhost:3001/api/reportes/estadisticas")
      .then((res) => {
        if (res.data.success) {
          setEstadisticas(res.data.data);
        }
        if (!esAutomatico) setSincronizando(false);
      })
      .catch((err) => {
        console.error("Error al sincronizar con la base de datos:", err);
        if (!esAutomatico) setSincronizando(false);
      });
  };

  useEffect(() => {
    cargarDatosBD();
    const intervalo = setInterval(() => {
      cargarDatosBD(true);
    }, 5000);
    return () => clearInterval(intervalo);
  }, []);

  const pctActivos =
    estadisticas.totalUsuarios > 0
      ? (estadisticas.usuariosActivos / estadisticas.totalUsuarios) * 100
      : 0;
  const pctInactivos =
    estadisticas.totalUsuarios > 0
      ? (estadisticas.usuariosInactivos / estadisticas.totalUsuarios) * 100
      : 0;

  const totalInv =
    estadisticas.totalInventario > 0 ? estadisticas.totalInventario : 1;
  const pctDisponibles = (estadisticas.equiposDisponibles / totalInv) * 100;
  const pctMantenimiento = (estadisticas.equiposMantenimiento / totalInv) * 100;
  const pctDanados = (estadisticas.equiposDanados / totalInv) * 100;

  return (
    <div className="dashboard-container">
      <Sidebar />
      <main className="main-content">
        <header className="top-bar reportes-header">
          <div className="reportes-header-info">
            <h2>Reportes y Estadísticas</h2>
            <p className="reportes-header-subtitle">
              Métricas de rendimiento conectadas directamente a los registros de
              ControlFit.
            </p>
          </div>

          <div className="reportes-header-actions">
            <div className="sync-badge">
              <span className="sync-dot"></span>
              <span>
                Sincronizado:{" "}
                <strong>{estadisticas.ultimaActualizacion}</strong>
              </span>
            </div>

            <button
              onClick={() => cargarDatosBD(false)}
              className="btn-actualizar"
            >
              <RefreshCw size={14} className={sincronizando ? "spin" : ""} />
              Actualizar
            </button>
          </div>
        </header>

        <section className="content-area reportes-content-area">
          {/* Grilla principal */}
          <div className="reportes-grid">
            {/* Tarjeta 1: Base de Miembros */}
            <div className="reportes-card card-border-blue">
              <div className="reportes-card-header">
                <span className="reportes-card-title">Base de Miembros</span>
                <div className="reportes-icon-wrapper icon-bg-blue">
                  <Users size={22} color="#38bdf8" />
                </div>
              </div>

              <div className="reportes-card-number">
                {estadisticas.totalUsuarios}
              </div>

              <div className="reportes-status-pill-group">
                <span className="text-success">
                  ✔ Activos: {estadisticas.usuariosActivos}
                </span>
                <span className="text-danger">
                  ✖ Inactivos: {estadisticas.usuariosInactivos}
                </span>
              </div>

              <div>
                <div className="reportes-progress-label">
                  <span>Distribución de Actividad</span>
                  <span>{pctActivos.toFixed(0)}% Activos</span>
                </div>
                <div className="reportes-progress-track">
                  <div
                    className="reportes-progress-fill-success"
                    style={{ width: `${pctActivos}%` }}
                    title="Activos"
                  ></div>
                  <div
                    className="reportes-progress-fill-danger"
                    style={{ width: `${pctInactivos}%` }}
                    title="Inactivos"
                  ></div>
                </div>
              </div>
            </div>

            {/* Tarjeta 2: Registros de Inventario */}
            <div className="reportes-card card-border-green">
              <div className="reportes-card-header">
                <span className="reportes-card-title">
                  Registros de Inventario
                </span>
                <div className="reportes-icon-wrapper icon-bg-green">
                  <Package size={22} color="#10b981" />
                </div>
              </div>

              <div className="reportes-card-number">
                {estadisticas.totalInventario}
              </div>

              <div className="reportes-info-box">
                📦 Artículos totales registrados en la BD
              </div>

              <div>
                <div className="reportes-progress-label">
                  <span>Estado de Base de Datos</span>
                  <span>100% Sincronizado</span>
                </div>
                <div className="reportes-progress-track">
                  <div
                    className="reportes-progress-fill-success"
                    style={{ width: "100%" }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Tarjeta 3: Estado Operativo */}
            <div className="reportes-card card-border-amber reportes-card-full">
              <div className="reportes-card-header">
                <span className="reportes-card-title">
                  Estado Operativo de Equipos
                </span>
                <div className="reportes-icon-wrapper icon-bg-amber">
                  <BarChart3 size={22} color="#f59e0b" />
                </div>
              </div>

              <div className="reportes-status-grid">
                <div className="status-item-box">
                  <span className="dot-indicator dot-success"></span>
                  <span className="status-item-text">
                    Disponibles:{" "}
                    <strong>{estadisticas.equiposDisponibles}</strong>
                  </span>
                </div>
                <div className="status-item-box">
                  <span className="dot-indicator dot-amber"></span>
                  <span className="status-item-text">
                    En Mantenimiento:{" "}
                    <strong>{estadisticas.equiposMantenimiento}</strong>
                  </span>
                </div>
                <div className="status-item-box">
                  <span className="dot-indicator dot-danger"></span>
                  <span className="status-item-text">
                    Dañados / Baja:{" "}
                    <strong>{estadisticas.equiposDanados}</strong>
                  </span>
                </div>
              </div>

              <div>
                <div className="reportes-progress-label">
                  <span>Proporción de Estado de Equipos</span>
                  <span>Actualizado en tiempo real</span>
                </div>
                <div className="reportes-progress-track-lg">
                  <div
                    className="reportes-progress-fill-success"
                    style={{ width: `${pctDisponibles}%` }}
                    title="Disponibles"
                  ></div>
                  <div
                    className="reportes-progress-fill-amber"
                    style={{ width: `${pctMantenimiento}%` }}
                    title="Mantenimiento"
                  ></div>
                  <div
                    className="reportes-progress-fill-danger"
                    style={{ width: `${pctDanados}%` }}
                    title="Dañados"
                  ></div>
                </div>
              </div>
            </div>
          </div>

          {/* Caja de alerta del sistema mejorada */}
          <div
            className={`reportes-alert-box ${estadisticas.equiposDanados > 0 ? "alert-danger-border" : "alert-success-border"}`}
          >
            <div
              className={`reportes-alert-icon-wrapper ${estadisticas.equiposDanados > 0 ? "alert-bg-danger" : "alert-bg-success"}`}
            >
              <AlertCircle
                size={24}
                color={estadisticas.equiposDanados > 0 ? "#ef4444" : "#10b981"}
              />
            </div>
            <div>
              <h3 className="reportes-alert-title">Estado del Sistema</h3>
              <p className="reportes-alert-desc">
                {estadisticas.equiposDanados > 0
                  ? `Alerta: La base de datos registra ${estadisticas.equiposDanados} elemento(s) en estado crítico o de baja que requieren atención.`
                  : "La base de datos no reporta incidencias críticas en el inventario actual."}
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Reportes;
