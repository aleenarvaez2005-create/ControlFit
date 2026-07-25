// backend/db.js
const mysql = require('mysql2');

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',            // Asegúrate que esté vacío si no tienes contraseña en XAMPP
    database: 'db_controlfit' // Nombre exacto de tu BD
});

db.connect((err) => {
    if (err) {
        console.error('Error al conectar a la base de datos:', err);
        return;
    }
    console.log('Conectado exitosamente a la base de datos: db_controlfit');
});

module.exports = db;