/**
 * Maneja errores no capturados y responde con un mensaje genérico.
 * @param {Error & { status?: number }} error - Error a procesar.
 * @param {import('express').Request} req - Solicitud que provocó el error.
 * @param {import('express').Response} res - Respuesta donde se notificará el fallo.
 * @param {import('express').NextFunction} next - Función para delegar si ya se enviaron cabeceras.
 * @returns {void}
 */
const errorHandler = (error, req, res, next) => {
  console.error('Error no manejado:', error);

  if (res.headersSent) {
    return next(error);
  }

  res.status(error.status || 500).json({
    success: false,
    error: 'Error interno del servidor'
  });
};

module.exports = errorHandler;

