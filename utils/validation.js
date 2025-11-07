/**
 * Valida que un texto cumpla con el formato básico de correo electrónico.
 * @param {string} email - Correo a validar.
 * @returns {boolean} Indica si el correo tiene un formato válido.
 */
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Verifica que los datos de un usuario contengan nombre y un email válido opcional.
 * @param {{ name: string, email?: string }} userData - Datos del usuario a validar.
 * @returns {{ isValid: boolean, error?: string }} Resultado de la validación.
 */
const validateUser = (userData) => {
  if (!userData || typeof userData !== 'object') {
    return { isValid: false, error: 'Datos de usuario inválidos' };
  }

  if (!userData.name || typeof userData.name !== 'string' || userData.name.trim() === '') {
    return { isValid: false, error: 'El nombre es requerido y debe ser una cadena no vacía' };
  }

  if (userData.name.trim().length < 2) {
    return { isValid: false, error: 'El nombre debe tener al menos 2 caracteres' };
  }

  if (userData.email && !isValidEmail(userData.email)) {
    return { isValid: false, error: 'El formato del email no es válido' };
  }

  return { isValid: true };
};

module.exports = {
  isValidEmail,
  validateUser
};

