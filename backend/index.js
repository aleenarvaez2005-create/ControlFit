// backend/server.js
const express = require('express');
const cors = require('cors');
const db = require('./db');
const app = express();

// Importación de rutas
const usuarioRoutes = require('./routes/usuarios');
const sociosRoutes = require('./routes/socios');
const pagosRoutes = require('./routes/pagos');
const inventarioRoutes = require('./routes/inventario');
const dashboardRoutes = require('./routes/dashboard');
const reportesRoutes = require('./routes/reportes');

// Middlewares
app.use(cors());
app.use(express.json());

// Registro de rutas
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/socios', sociosRoutes);
app.use('/api/pagos', pagosRoutes);
app.use('/api/inventario', inventarioRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/reportes', reportesRoutes);

app.get('/', (req, res) => {
    res.json({ message: "Servidor de ControlFit activo" });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en el puerto ${PORT}`);
});