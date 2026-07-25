const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/estadisticas', async (req, res) => {
  try {
    // Consultamos la tabla correcta: 'socios' e 'inventario'
    const querySocios = "SELECT * FROM socios";
    const queryInventario = "SELECT * FROM inventario";

    db.query(querySocios, (err, resultadosSocios) => {
      if (err) {
        console.error("Error al consultar socios:", err);
        return res.status(500).json({ success: false, error: 'Error al consultar socios' });
      }

      db.query(queryInventario, (errInv, resultadosInventario) => {
        if (errInv) {
          console.error("Error al consultar inventario:", errInv);
          return res.status(500).json({ success: false, error: 'Error al consultar inventario' });
        }

        // Conteo exacto adaptado a los datos reales (estado 'activo' en minúsculas)
        const totalUsuarios = resultadosSocios.length;
        const usuariosActivos = resultadosSocios.filter(s => (s.estado || '').toLowerCase() === 'activo').length;
        const usuariosInactivos = totalUsuarios - usuariosActivos;

        const totalInventario = resultadosInventario.length;
        const equiposDisponibles = resultadosInventario.filter(i => (i.estado || '').toLowerCase().includes('disponible')).length;
        const equiposMantenimiento = resultadosInventario.filter(i => (i.estado || '').toLowerCase().includes('mantenimiento')).length;
        const equiposDanados = resultadosInventario.filter(i => !(i.estado || '').toLowerCase().includes('disponible') && !(i.estado || '').toLowerCase().includes('mantenimiento')).length;

        res.json({
          success: true,
          data: {
            totalUsuarios,
            usuariosActivos,
            usuariosInactivos,
            totalInventario,
            equiposDisponibles,
            equiposMantenimiento,
            equiposDanados,
            ultimaActualizacion: new Date().toLocaleTimeString()
          }
        });
      });
    });

  } catch (error) {
    console.error("Error general en el servidor:", error);
    res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
});

module.exports = router;