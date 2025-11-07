const express = require('express');

const { db, DB_PATH, closeDatabase } = require('./db');
const userRoutes = require('./routes/userRoutes');
const healthRoutes = require('./routes/healthRoutes');
const notFoundHandler = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');
const { registerGracefulShutdown } = require('./utils/gracefulShutdown');

const PORT = process.env.PORT || 3000;
const app = express();

app.use(express.json());

app.use('/users', userRoutes);
app.use('/health', healthRoutes);

app.use('*', notFoundHandler);
app.use(errorHandler);

const server = app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
  console.log(`Entorno: ${process.env.NODE_ENV || 'development'}`);
  console.log(`Base de datos: ${DB_PATH}`);
});

registerGracefulShutdown(server, closeDatabase);

module.exports = { app, db };
