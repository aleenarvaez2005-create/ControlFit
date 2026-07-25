const express = require('express');
const router = express.Router();
const db = require('../db');

// Ruta para obtener todos los usuarios
router.get('/', (req, res) => {
    db.query('SELECT * FROM usuarios', (err, results) => {
        if (err) return res.status(500).json(err);
        res.json(results);
    });
});

// Ruta para verificar login
router.post('/login', (req, res) => {
    const { correo, password } = req.body;
    
    // Consulta básica para buscar al usuario
    const sql = "SELECT * FROM usuarios WHERE correo = ? AND password = ?";
    
    db.query(sql, [correo, password], (err, results) => {
        if (err) return res.status(500).json(err);
        
        if (results.length > 0) {
            res.json({ success: true, user: results[0] });
        } else {
            res.status(401).json({ success: false, message: "Correo o contraseña incorrectos" });
        }
    });
});

module.exports = router;