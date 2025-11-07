const { dbQuery, dbGet, dbRun } = require('../db');
const { validateUser } = require('../utils/validation');

/**
 * Recupera todos los usuarios ordenados por fecha de creación.
 * @param {import('express').Request} req - Solicitud HTTP entrante.
 * @param {import('express').Response} res - Respuesta HTTP saliente.
 * @returns {Promise<void>} Promesa que se resuelve al enviar la respuesta.
 */
const getUsers = async (req, res) => {
  try {
    const users = await dbQuery(`
      SELECT id, name, email, created_at, updated_at 
      FROM users 
      ORDER BY created_at DESC
    `);

    res.json({
      success: true,
      data: users,
      count: users.length
    });
  } catch (error) {
    console.error('Error al obtener usuarios:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor al obtener usuarios'
    });
  }
};

/**
 * Obtiene un usuario por su identificador único.
 * @param {import('express').Request} req - Solicitud con el parámetro `id`.
 * @param {import('express').Response} res - Respuesta HTTP saliente.
 * @returns {Promise<void>} Promesa que se resuelve al enviar la respuesta.
 */
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await dbGet(
      'SELECT id, name, email, created_at, updated_at FROM users WHERE id = ?',
      [id]
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'Usuario no encontrado'
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Error al obtener usuario:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor al obtener el usuario'
    });
  }
};

/**
 * Crea un nuevo usuario a partir del cuerpo de la solicitud.
 * @param {import('express').Request} req - Solicitud con `name` y `email` opcional.
 * @param {import('express').Response} res - Respuesta HTTP saliente.
 * @returns {Promise<void>} Promesa que se resuelve al enviar la respuesta.
 */
const createUser = async (req, res) => {
  try {
    const validation = validateUser(req.body);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        error: validation.error
      });
    }

    const { name, email } = req.body;
    const userData = {
      name: name.trim(),
      email: email ? email.trim() : null
    };

    const result = await dbRun(
      'INSERT INTO users (name, email) VALUES (?, ?)',
      [userData.name, userData.email]
    );

    const newUser = await dbGet(
      'SELECT id, name, email, created_at, updated_at FROM users WHERE id = ?',
      [result.id]
    );

    res.status(201).json({
      success: true,
      message: 'Usuario creado exitosamente',
      data: newUser
    });
  } catch (error) {
    console.error('Error al crear usuario:', error);

    if (error.message && error.message.includes('UNIQUE constraint failed')) {
      return res.status(409).json({
        success: false,
        error: 'El email ya está en uso'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Error interno del servidor al crear usuario'
    });
  }
};

/**
 * Actualiza los datos de un usuario existente.
 * @param {import('express').Request} req - Solicitud con `id` en params y datos en el cuerpo.
 * @param {import('express').Response} res - Respuesta HTTP saliente.
 * @returns {Promise<void>} Promesa que se resuelve al enviar la respuesta.
 */
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const validation = validateUser(req.body);

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        error: validation.error
      });
    }

    const { name, email } = req.body;
    const userData = {
      name: name.trim(),
      email: email ? email.trim() : null
    };

    const existingUser = await dbGet('SELECT id FROM users WHERE id = ?', [id]);
    if (!existingUser) {
      return res.status(404).json({
        success: false,
        error: 'Usuario no encontrado'
      });
    }

    await dbRun(
      'UPDATE users SET name = ?, email = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [userData.name, userData.email, id]
    );

    const updatedUser = await dbGet(
      'SELECT id, name, email, created_at, updated_at FROM users WHERE id = ?',
      [id]
    );

    res.json({
      success: true,
      message: 'Usuario actualizado exitosamente',
      data: updatedUser
    });
  } catch (error) {
    console.error('Error al actualizar usuario:', error);

    if (error.message && error.message.includes('UNIQUE constraint failed')) {
      return res.status(409).json({
        success: false,
        error: 'El email ya está en uso'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Error interno del servidor al actualizar usuario'
    });
  }
};

/**
 * Elimina un usuario por su identificador.
 * @param {import('express').Request} req - Solicitud con el parámetro `id`.
 * @param {import('express').Response} res - Respuesta HTTP saliente.
 * @returns {Promise<void>} Promesa que se resuelve al enviar la respuesta.
 */
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const existingUser = await dbGet('SELECT id FROM users WHERE id = ?', [id]);
    if (!existingUser) {
      return res.status(404).json({
        success: false,
        error: 'Usuario no encontrado'
      });
    }

    await dbRun('DELETE FROM users WHERE id = ?', [id]);

    res.json({
      success: true,
      message: 'Usuario eliminado exitosamente'
    });
  } catch (error) {
    console.error('Error al eliminar usuario:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor al eliminar usuario'
    });
  }
};

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
};

