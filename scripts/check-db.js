import { pool } from '../src/db.js';

try {
  const result = await pool.query('SELECT current_database() AS database, current_user AS user, now() AS server_time');
  console.log(`Conexión correcta a PostgreSQL: base=${result.rows[0].database}, usuario=${result.rows[0].user}`);
} catch (error) {
  console.error('No se pudo conectar a PostgreSQL. Revisa que el servicio esté iniciado y DATABASE_URL sea correcto.');
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
