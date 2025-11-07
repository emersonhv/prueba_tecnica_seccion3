/**
 * Configura el apagado controlado del servidor y la base de datos.
 * @param {import('http').Server} server - Instancia HTTP a cerrar.
 * @param {() => Promise<void>} closeDatabase - Función que cierra la base de datos.
 * @returns {void}
 */
const registerGracefulShutdown = (server, closeDatabase) => {
  const shutdown = () => {
    console.log('Cerrando conexiones...');
    server.close(() => {
      console.log('Servidor HTTP cerrado.');
      closeDatabase()
        .then(() => {
          console.log('Conexión a la base de datos cerrada.');
          process.exit(0);
        })
        .catch((error) => {
          console.error('Error al cerrar la base de datos:', error.message);
          process.exit(1);
        });
    });
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
};

module.exports = {
  registerGracefulShutdown
};

