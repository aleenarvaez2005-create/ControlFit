const express = require('express');
const router = express.Router();
const db = require('../db');

// Obtener todo el inventario
router.get('/equipos', (req, res) => {
  const query = "SELECT * FROM inventario ORDER BY id DESC";
  db.query(query, (err, results) => {
    if (err) return res.status(500).json({ error: 'Error al obtener el inventario' });
    res.json(results);
  });
});

// Agregar nuevo elemento
router.post('/equipos', (req, res) => {
  const { nombre_objeto, cantidad, estado, ultima_revision } = req.body;
  
  const query = `INSERT INTO inventario (nombre_objeto, cantidad, estado, ultima_revision) VALUES (?, ?, ?, ?)`;
  
  db.query(query, [nombre_objeto, cantidad, estado, ultima_revision], (err, result) => {
    if (err) {
      console.error("❌ Error al registrar objeto:", err.sqlMessage);
      return res.status(500).json({ error: 'Error al registrar el objeto' });
    }
    res.json({ success: true, mensaje: 'Objeto registrado correctamente en el inventario.' });
  });
});

// Actualizar un objeto del inventario (completo)
router.put('/equipos/:id', (req, res) => {
  const equipoId = req.params.id;
  const { nombre_objeto, cantidad, estado, ultima_revision } = req.body;

  const query = `UPDATE inventario SET nombre_objeto = ?, cantidad = ?, estado = ?, ultima_revision = ? WHERE id = ?`;
  
  db.query(query, [nombre_objeto, cantidad, estado, ultima_revision || null, equipoId], (err, result) => {
    if (err) {
      console.error("❌ Error al actualizar objeto:", err.sqlMessage);
      return res.status(500).json({ error: 'Error al actualizar el objeto' });
    }
    res.json({ success: true, mensaje: 'Objeto actualizado correctamente.' });
  });
});

// 👉 NUEVA RUTA: Actualizar únicamente el estado del equipo (para el selector con iconos)
router.put('/equipos/:id/estado', (req, res) => {
  const equipoId = req.params.id;
  const { estado } = req.body;

  const query = "UPDATE inventario SET estado = ? WHERE id = ?";
  
  db.query(query, [estado, equipoId], (err, result) => {
    if (err) {
      console.error("❌ Error al actualizar el estado:", err.sqlMessage);
      return res.status(500).json({ success: false, error: 'Error al actualizar el estado' });
    }
    res.json({ success: true, mensaje: 'Estado actualizado correctamente.' });
  });
});

// Eliminar elemento del inventario
router.delete('/equipos/:id', (req, res) => {
  const equipoId = req.params.id;
  const query = "DELETE FROM inventario WHERE id = ?";
  
  db.query(query, [equipoId], (err, result) => {
    if (err) return res.status(500).json({ error: 'Error al eliminar el objeto' });
    res.json({ success: true, mensaje: 'Objeto eliminado del inventario.' });
  });
});

module.exports = router;