// backend/db.js
const mysql = require('mysql2');

// Utiliza la variable de entorno DATABASE_URL de Railway si existe, 
// de lo contrario usa la configuración local de XAMPP por defecto.
const db = mysql.createConnection(process.env.DATABASE_URL || {
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'db_controlfit',
    port: 3306
});

db.connect((err) => {
    if (err) {
        console.error('Error al conectar a la base de datos:', err);
        return;
    }
    console.log('Conectado exitosamente a la base de datos');
});

// Manejo opcional de reconexión para entornos en la nube
db.on('error', (err) => {
    console.error('Error en la base de datos:', err);
    if (err.code === 'PROTOCOL_CONNECTION_LOST') {
        console.error('La conexión con la base de datos fue cerrada.');
    }
});

module.exports = db;