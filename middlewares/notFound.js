/**
 * Responde con un error 404 para rutas no definidas.
 * @param {import('express').Request} req - Solicitud que no encontró coincidencia.
 * @param {import('express').Response} res - Respuesta donde se envía el 404.
 * @returns {void}
 */
const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    error: `Ruta ${req.originalUrl} no encontrada`
  });
};

module.exports = notFoundHandler;

