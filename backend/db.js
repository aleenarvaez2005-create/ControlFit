// backend/db.js
const mysql = require('mysql2');

// Si existe la URL de Railway la usa; de lo contrario, usa las variables separadas de respaldo
const dbConfig = process.env.DATABASE_URL ? process.env.DATABASE_URL : {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT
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