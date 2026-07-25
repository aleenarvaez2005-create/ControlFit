const express = require('express');
const router = express.Router();

// Ruta de prueba temporal para evitar el error
router.get('/', (req, res) => {
    res.json({ message: "Módulo en construcción" });
});

module.exports = router;