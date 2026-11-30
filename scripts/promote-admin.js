import { pool } from '../src/db.js';

const email = process.argv[2]?.trim().toLowerCase();
if (!email || !email.includes('@')) {
  console.error('Uso: npm run db:promote-admin -- correo@example.com');
  process.exit(1);
}

try {
  const result = await pool.query('UPDATE users SET role=$1 WHERE email=$2 RETURNING id,email,role', ['admin', email]);
  if (!result.rowCount) {
    console.error('No existe un usuario con ese correo. Regístralo primero desde la API.');
    process.exitCode = 1;
  } else {
    console.log(`Usuario promovido a administrador: ${result.rows[0].email}`);
  }
} catch (error) {
  console.error('No se pudo promover el usuario:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
