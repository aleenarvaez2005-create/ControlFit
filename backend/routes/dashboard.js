const express = require('express');
const router = express.Router();
const db = require('../db');

// 1. Obtener resumen y actualizar vencidos
router.get('/resumen', (req, res) => {
  const queryDesactivar = `
    UPDATE socios 
    SET estado = 'inactivo' 
    WHERE fecha_vencimiento < CURDATE() AND estado = 'activo'
  `;

  db.query(queryDesactivar, (err) => {
    if (err) return res.status(500).json({ error: 'Error al actualizar estados vencidos' });

    const query = `
      SELECT 
        SUM(CASE WHEN estado = 'activo' THEN 1 ELSE 0 END) as activos,
        SUM(CASE WHEN estado = 'inactivo' THEN 1 ELSE 0 END) as inactivos,
        (SELECT COUNT(*) FROM socios 
         WHERE fecha_vencimiento BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 5 DAY)
         AND estado = 'activo') as proximos_vencer
      FROM socios;
    `;
    
    const queryAlertas = `
      SELECT id, nombre, apellido, fecha_vencimiento, email 
      FROM socios 
      WHERE fecha_vencimiento BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 5 DAY)
      AND estado = 'activo';
    `;

    db.query(query, (err, statsResult) => {
      if (err) return res.status(500).json({ error: 'Error al obtener estadísticas' });
      
      db.query(queryAlertas, (err, alertasResult) => {
        if (err) return res.status(500).json({ error: 'Error al obtener alertas' });
        
        res.json({ 
          stats: statsResult[0], 
          alertas: alertasResult 
        });
      });
    });
  });
});

// 2. Web Service Local para Avisos
router.post('/enviar-aviso', (req, res) => {
  const { nombre, apellido, fecha_vencimiento } = req.body;
  console.log(`[WEB SERVICE CORREO] 📧 Enviando alerta a ${nombre} ${apellido}, Vence: ${fecha_vencimiento}`);
  res.json({
    success: true,
    mensaje: `Aviso enviado exitosamente al correo del socio ${nombre} ${apellido}.`
  });
});

// 3. Registrar Pago (Asegurando que tipo_membresia se guarde correctamente)
router.post('/registrar-pago', (req, res) => {
  const { socio_id, monto, tipo_membresia, metodo_pago } = req.body;
  
  const diasExtension = tipo_membresia === 'Anual' ? 365 : 30;
  const estadoPago = metodo_pago === 'Tarjeta' ? 'Pagado con éxito' : 'Pendiente';

  const queryPago = `INSERT INTO pagos (socio_id, monto, tipo_membresia, metodo_pago, estado, fecha_pago) VALUES (?, ?, ?, ?, ?, NOW())`;
  
  db.query(queryPago, [socio_id, monto, tipo_membresia, metodo_pago, estadoPago], (err, resultPago) => {
    if (err) {
      console.error("❌ ERROR MYSQL al insertar pago:", err.sqlMessage);
      return res.status(500).json({ error: 'Error al registrar el pago: ' + err.sqlMessage });
    }

    // SI ES TARJETA: Actualiza fecha de inscripción, vencimiento, tipo de membresía y estado de inmediato
    if (metodo_pago === 'Tarjeta') {
      const queryActivarSocio = `
        UPDATE socios 
        SET fecha_inscripcion = fecha_vencimiento,
            fecha_vencimiento = DATE_ADD(IF(fecha_vencimiento > CURDATE(), fecha_vencimiento, CURDATE()), INTERVAL ? DAY),
            tipo_membresia = ?,
            estado = 'activo'
        WHERE id = ?
      `;

      db.query(queryActivarSocio, [diasExtension, tipo_membresia, socio_id], (err) => {
        if (err) {
          console.error("❌ ERROR al actualizar socio:", err.sqlMessage);
          return res.status(500).json({ error: 'Error al actualizar el estado del socio' });
        }
        
        return res.json({
          success: true,
          mensaje: 'Pago con tarjeta procesado con éxito y membresía actualizada.'
        });
      });
    } else {
      // SI ES EFECTIVO: Queda pendiente, NO altera al socio todavía
      return res.json({
        success: true,
        mensaje: 'Pago en efectivo registrado como pendiente en el historial.'
      });
    }
  });
});

// 4. Confirmar pago pendiente en efectivo (Actualiza fechas, tipo de membresía y estado del socio)
router.post('/confirmar-efectivo/:id', (req, res) => {
  const pagoId = req.params.id;

  const queryUpdatePago = `UPDATE pagos SET estado = 'Pagado con éxito' WHERE id = ?`;
  
  db.query(queryUpdatePago, [pagoId], (err, result) => {
    if (err) return res.status(500).json({ error: 'Error al actualizar el pago' });

    const queryGetPagoInfo = `SELECT socio_id, tipo_membresia FROM pagos WHERE id = ?`;
    db.query(queryGetPagoInfo, [pagoId], (err, rows) => {
      if (err || rows.length === 0) return res.status(500).json({ error: 'No se encontró la información del pago' });

      const socioId = rows[0].socio_id;
      const tipoMembresia = rows[0].tipo_membresia;
      const diasExtension = tipoMembresia === 'Anual' ? 365 : 30;

      const queryActivarSocio = `
        UPDATE socios 
        SET fecha_inscripcion = fecha_vencimiento,
            fecha_vencimiento = DATE_ADD(IF(fecha_vencimiento > CURDATE(), fecha_vencimiento, CURDATE()), INTERVAL ? DAY),
            tipo_membresia = ?,
            estado = 'activo'
        WHERE id = ?
      `;

      db.query(queryActivarSocio, [diasExtension, tipoMembresia, socioId], (err) => {
        if (err) {
          console.error("❌ ERROR al activar socio:", err.sqlMessage);
          return res.status(500).json({ error: 'Error al activar membresía del socio' });
        }

        console.log(`[WEB SERVICE CORREO] 📧 Notificación de pago exitoso enviada por correo para el pago #${pagoId}`);
        res.json({ 
          success: true, 
          mensaje: 'Pago en efectivo confirmado con éxito. Notificación enviada por correo y membresía activada.' 
        });
      });
    });
  });
});

// 5. Historial de Pagos
router.get('/historial-pagos', (req, res) => {
  const queryHistorial = `
    SELECT p.id, s.nombre, s.apellido, p.monto, p.tipo_membresia, p.metodo_pago, p.estado, p.fecha_pago 
    FROM pagos p
    JOIN socios s ON p.socio_id = s.id
    ORDER BY p.fecha_pago DESC;
  `;

  db.query(queryHistorial, (err, results) => {
    if (err) return res.status(500).json({ error: 'Error al obtener el historial de pagos' });
    res.json(results);
  });
});

module.exports = router;