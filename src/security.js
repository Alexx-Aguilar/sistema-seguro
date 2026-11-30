import { randomUUID } from 'node:crypto';
import { query } from './db.js';
import { sha256, randomToken } from './crypto.js';
import { logger } from './logger.js';

export const sessionCookie = 'sv_session';
export async function recordSecurityEvent(eventType, req, userId = null, metadata = {}) {
  await query('INSERT INTO security_events (event_type, user_id, ip, metadata) VALUES ($1,$2,$3,$4)', [eventType, userId, req.ip, metadata]);
  logger.info({ eventType, userId, ip: req.ip }, 'security event');
}

export async function createSession(userId) {
  const token = randomToken();
  await query('INSERT INTO sessions (id,user_id,token_hash,expires_at) VALUES ($1,$2,$3,now()+interval \'2 hours\')', [randomUUID(), userId, sha256(token)]);
  return token;
}

export async function authenticate(req, res, next) {
  try {
    const token = req.cookies?.[sessionCookie];
    if (!token) return res.status(401).json({ error: 'Autenticación requerida' });
    const result = await query('SELECT u.id,u.email,u.name,u.role,s.id AS session_id FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>now()', [sha256(token)]);
    if (!result.rowCount) return res.status(401).json({ error: 'Sesión inválida o expirada' });
    req.user = result.rows[0];
    return next();
  } catch (error) { return next(error); }
}

export function requireRole(...roles) { return (req, res, next) => roles.includes(req.user?.role) ? next() : res.status(403).json({ error: 'Acceso denegado' }); }
