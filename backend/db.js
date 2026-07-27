// backend/db.js
const mysql = require('mysql2');

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT
});

db.connect((err) => {
    if (err) {
        console.error('--- ERROR DETALLADO DE CONEXION ---', err);
        return;
    }
    console.log('Conectado exitosamente a la base de datos');
});

module.exports = db;