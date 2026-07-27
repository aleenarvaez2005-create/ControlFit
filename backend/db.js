// backend/db.js
const mysql = require('mysql2');

// Usamos directamente DATABASE_URL que Railway provee
const db = mysql.createConnection(process.env.DATABASE_URL);

db.connect((err) => {
    if (err) {
        console.error('--- ERROR DETALLADO DE CONEXION ---', err);
        return;
    }
    console.log('Conectado exitosamente a la base de datos');
});

module.exports = db;