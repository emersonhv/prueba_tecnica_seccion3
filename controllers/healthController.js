const { dbGet } = require('../db');

/**
 * Verifica el estado del servicio y la disponibilidad de la base de datos.
 * @param {import('express').Request} req - Solicitud HTTP entrante.
 * @param {import('express').Response} res - Respuesta HTTP saliente.
 * @returns {Promise<void>} Promesa que se resuelve al enviar la respuesta.
 */
const healthCheck = async (req, res) => {
  try {
    await dbGet('SELECT 1 as health_check');

    res.status(200).json({
      status: 'OK',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      database: 'connected'
    });
  } catch (error) {
    res.status(503).json({
      status: 'ERROR',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      database: 'disconnected',
      error: 'Database connection failed'
    });
  }
};

module.exports = {
  healthCheck
};

