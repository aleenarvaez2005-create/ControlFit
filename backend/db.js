// backend/db.js
const mysql = require('mysql2');

// Si existe la URL o las variables de Railway las usa; de lo contrario, usa XAMPP para desarrollo local
const dbConfig = process.env.DATABASE_URL ? process.env.DATABASE_URL : {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD !== undefined ? process.env.DB_PASSWORD : '',
    database: process.env.DB_NAME || 'db_controlfit',
    port: process.env.DB_PORT || 3306
};

const db = mysql.createConnection(dbConfig);

db.connect((err) => {
    if (err) {
        console.error('--- ERROR DETALLADO DE CONEXION ---', err);
        return;
    }
    console.log('Conectado exitosamente a la base de datos');
});

module.exports = db;