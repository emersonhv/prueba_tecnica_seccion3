const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'database.sqlite');

/**
 * Inserta registros de ejemplo en la tabla de usuarios si está vacía.
 * @param {sqlite3.Database} db - Conexión activa a la base de datos.
 * @returns {void}
 */
function seedInitialData(db) {
  const checkDataQuery = 'SELECT COUNT(*) as count FROM users';

  db.get(checkDataQuery, (err, row) => {
    if (err) {
      console.error('Error al verificar datos:', err.message);
      return;
    }

    if (row.count === 0) {
      const insertQuery = `
        INSERT INTO users (name, email) 
        VALUES 
        ('Viviana Gonzalez', 'viviana@example.com'),
        ('Mario Montero', 'mario@example.com')
      `;

      db.run(insertQuery, (insertErr) => {
        if (insertErr) {
          console.error('Error al insertar datos iniciales:', insertErr.message);
          return;
        }
        console.log('Datos iniciales insertados correctamente.');
      });
    }
  });
}

/**
 * Crea la tabla de usuarios si no existe y dispara la carga inicial.
 * @param {sqlite3.Database} db - Conexión activa a la base de datos.
 * @returns {void}
 */
function initializeDatabase(db) {
  const createTableQuery = `
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `;

  db.run(createTableQuery, (err) => {
    if (err) {
      console.error('Error al crear la tabla:', err.message);
      return;
    }
    console.log('Tabla de usuarios verificada/creada correctamente.');
    seedInitialData(db);
  });
}

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Error al conectar con la base de datos:', err.message);
    process.exit(1);
  }
  console.log('Conectado a la base de datos SQLite.');
  initializeDatabase(db);
});

/**
 * Ejecuta una consulta SELECT y devuelve todas las filas encontradas.
 * @param {string} sql - Sentencia SQL a ejecutar.
 * @param {Array<unknown>} [params=[]] - Parámetros para la sentencia.
 * @returns {Promise<Array<Record<string, unknown>>>} Promesa con los resultados.
 */
const dbQuery = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) {
        reject(err);
      } else {
        resolve(rows);
      }
    });
  });

/**
 * Ejecuta una sentencia que modifica datos y expone metadatos de la operación.
 * @param {string} sql - Sentencia SQL a ejecutar.
 * @param {Array<unknown>} [params=[]] - Parámetros para la sentencia.
 * @returns {Promise<{ id: number, changes: number }>} Promesa con el id y cambios.
 */
const dbRun = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.run(sql, params, function callback(err) {
      if (err) {
        reject(err);
      } else {
        resolve({ id: this.lastID, changes: this.changes });
      }
    });
  });

/**
 * Ejecuta una consulta SELECT y devuelve una sola fila.
 * @param {string} sql - Sentencia SQL a ejecutar.
 * @param {Array<unknown>} [params=[]] - Parámetros para la sentencia.
 * @returns {Promise<Record<string, unknown>|undefined>} Promesa con la fila encontrada.
 */
const dbGet = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) {
        reject(err);
      } else {
        resolve(row);
      }
    });
  });

/**
 * Cierra la conexión con la base de datos de forma asíncrona.
 * @returns {Promise<void>} Promesa que se resuelve cuando la conexión se cierra.
 */
const closeDatabase = () =>
  new Promise((resolve, reject) => {
    db.close((err) => {
      if (err) {
        reject(err);
      } else {
        resolve();
      }
    });
  });

module.exports = {
  db,
  dbQuery,
  dbRun,
  dbGet,
  closeDatabase,
  DB_PATH
};

