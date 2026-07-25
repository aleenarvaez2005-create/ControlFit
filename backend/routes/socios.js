const express = require('express');
const router = express.Router();
const db = require('../db');

// Obtener todos los socios
router.get('/', (req, res) => {
  db.query('SELECT * FROM socios', (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results);
  });
});

// Agregar un nuevo socio
router.post('/add', (req, res) => {
  const { nombre, apellido, email, telefono, tipo_membresia, estado, fecha_vencimiento } = req.body;
  const sql = 'INSERT INTO socios (nombre, apellido, email, telefono, tipo_membresia, estado, fecha_vencimiento) VALUES (?, ?, ?, ?, ?, ?, ?)';
  
  db.query(sql, [nombre, apellido, email, telefono, tipo_membresia, estado, fecha_vencimiento], (err, result) => {
    if (err) return res.status(500).json(err);
    res.json({ message: 'Socio registrado con éxito', id: result.insertId });
  });
});

router.post('/update/:id', (req, res) => {
    const { id } = req.params;
    const { nombre, apellido, email, telefono, estado } = req.body;
    
    const query = `UPDATE socios SET nombre=?, apellido=?, email=?, telefono=?, estado=? WHERE id=?`;
    
    db.query(query, [nombre, apellido, email, telefono, estado, id], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: "Error al actualizar" });
        }
        res.json({ message: "Socio actualizado" });
    });
});

module.exports = router;