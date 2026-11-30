import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import cookieParser from 'cookie-parser';
import pinoHttp from 'pino-http';
import { randomUUID } from 'node:crypto';
import argon2 from 'argon2';
import { z } from 'zod';
import { query } from './db.js';
import { config } from './config.js';
import { encrypt, decrypt, sha256, randomToken } from './crypto.js';
import { authenticate, createSession, requireRole, recordSecurityEvent, sessionCookie } from './security.js';
import { logger } from './logger.js';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', config.TRUST_PROXY);
app.use(helmet({ contentSecurityPolicy: { directives: { defaultSrc: ["'self'"], scriptSrc: ["'self'"], objectSrc: ["'none'"], baseUri: ["'self'"] } }, hsts: config.NODE_ENV === 'production' ? undefined : false }));
app.use(cors({ origin: config.ALLOWED_ORIGIN, credentials: true, methods: ['GET','POST','PATCH','DELETE'] }));
app.use(express.json({ limit: '32kb', strict: true }));
app.use(cookieParser());
app.use((req, res, next) => { res.setHeader('Cache-Control', 'no-store'); next(); });
app.use(pinoHttp({ logger }));

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: 'draft-7', legacyHeaders: false, message: { error: 'Demasiados intentos. Intenta más tarde.' } });
const bodyString = z.string().trim().min(1).max(10000);
const email = z.string().trim().email().max(254).transform((v) => v.toLowerCase());
const password = z.string().min(12).max(128).regex(/[a-z]/).regex(/[A-Z]/).regex(/[0-9]/).regex(/[^A-Za-z0-9]/);
const registerSchema = z.object({ email, name: z.string().trim().min(2).max(100), password, sensitiveData: z.string().trim().min(4).max(100) });
const noteSchema = z.object({ title: z.string().trim().min(1).max(120), content: bodyString });
const resetSchema = z.object({ token: z.string().min(40).max(200), password });

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.post('/auth/register', async (req, res, next) => {
  try {
    const input = registerSchema.parse(req.body);
    const existing = await query('SELECT 1 FROM users WHERE email=$1', [input.email]);
    if (existing.rowCount) return res.status(409).json({ error: 'No se pudo completar el registro' });
    const hash = await argon2.hash(input.password, { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 });
    const user = await query('INSERT INTO users (id,email,name,password_hash,sensitive_data) VALUES ($1,$2,$3,$4,$5) RETURNING id,email,name,role', [randomUUID(), input.email, input.name, hash, encrypt(input.sensitiveData)]);
    await recordSecurityEvent('user_registered', req, user.rows[0].id);
    res.status(201).json({ user: user.rows[0] });
  } catch (error) { next(error); }
});

app.post('/auth/login', loginLimiter, async (req, res, next) => {
  try {
    const input = z.object({ email, password: z.string().min(1).max(128) }).parse(req.body);
    const result = await query('SELECT * FROM users WHERE email=$1', [input.email]);
    const user = result.rows[0];
    if (!user || !(await argon2.verify(user.password_hash, input.password))) {
      await recordSecurityEvent('login_failed', req, user?.id ?? null, { email: input.email });
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }
    const token = await createSession(user.id);
    res.cookie(sessionCookie, token, { httpOnly: true, secure: config.NODE_ENV === 'production', sameSite: 'lax', maxAge: 2 * 60 * 60 * 1000, path: '/' });
    await recordSecurityEvent('login_success', req, user.id);
    return res.json({ user: { id: user.id, email: user.email, name: user.name, role: user.role } });
  } catch (error) { next(error); }
});

app.post('/auth/logout', authenticate, async (req, res, next) => {
  try { await query('DELETE FROM sessions WHERE id=$1', [req.user.session_id]); await recordSecurityEvent('logout', req, req.user.id); res.clearCookie(sessionCookie); res.status(204).end(); } catch (error) { next(error); }
});

app.post('/auth/forgot-password', loginLimiter, async (req, res, next) => {
  try {
    const input = z.object({ email }).parse(req.body); const user = (await query('SELECT id FROM users WHERE email=$1', [input.email])).rows[0];
    if (user) { const token = randomToken(); await query('INSERT INTO password_reset_tokens (id,user_id,token_hash,expires_at) VALUES ($1,$2,$3,now()+interval \'15 minutes\')', [randomUUID(), user.id, sha256(token)]); logger.info({ userId: user.id }, 'password reset token created'); }
    res.json({ message: 'Si el correo existe, recibirás instrucciones.' });
  } catch (error) { next(error); }
});

app.post('/auth/reset-password', loginLimiter, async (req, res, next) => {
  try {
    const input = resetSchema.parse(req.body);
    const tokenRow = await query('SELECT id,user_id FROM password_reset_tokens WHERE token_hash=$1 AND used_at IS NULL AND expires_at>now()', [sha256(input.token)]);
    if (!tokenRow.rowCount) return res.status(400).json({ error: 'Token inválido o expirado' });
    const hash = await argon2.hash(input.password, { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 });
    await query('UPDATE users SET password_hash=$1 WHERE id=$2', [hash, tokenRow.rows[0].user_id]);
    await query('UPDATE password_reset_tokens SET used_at=now() WHERE id=$1', [tokenRow.rows[0].id]);
    await query('DELETE FROM sessions WHERE user_id=$1', [tokenRow.rows[0].user_id]);
    await recordSecurityEvent('password_reset', req, tokenRow.rows[0].user_id);
    return res.json({ message: 'Contraseña actualizada. Inicia sesión de nuevo.' });
  } catch (error) { next(error); }
});

app.get('/notes', authenticate, async (req, res, next) => { try { const rows = await query('SELECT id,title,created_at,updated_at FROM notes WHERE owner_id=$1 ORDER BY updated_at DESC', [req.user.id]); res.json({ notes: rows.rows }); } catch (error) { next(error); } });
app.post('/notes', authenticate, async (req, res, next) => { try { const input = noteSchema.parse(req.body); const row = await query('INSERT INTO notes (id,owner_id,title,content_ciphertext) VALUES ($1,$2,$3,$4) RETURNING id,title,created_at,updated_at', [randomUUID(), req.user.id, input.title, encrypt(input.content)]); res.status(201).json({ note: row.rows[0] }); } catch (error) { next(error); } });
app.get('/notes/:id', authenticate, async (req, res, next) => { try { const row = await query('SELECT id,title,content_ciphertext,created_at,updated_at FROM notes WHERE id=$1 AND owner_id=$2', [req.params.id, req.user.id]); if (!row.rowCount) return res.status(404).json({ error: 'Nota no encontrada' }); const note = row.rows[0]; note.content = decrypt(note.content_ciphertext); delete note.content_ciphertext; res.json({ note }); } catch (error) { next(error); } });
app.patch('/notes/:id', authenticate, async (req, res, next) => { try { const input = noteSchema.parse(req.body); const row = await query('UPDATE notes SET title=$1,content_ciphertext=$2,updated_at=now() WHERE id=$3 AND owner_id=$4 RETURNING id,title,created_at,updated_at', [input.title, encrypt(input.content), req.params.id, req.user.id]); if (!row.rowCount) return res.status(404).json({ error: 'Nota no encontrada' }); res.json({ note: row.rows[0] }); } catch (error) { next(error); } });
app.delete('/notes/:id', authenticate, async (req, res, next) => { try { const row = await query('DELETE FROM notes WHERE id=$1 AND owner_id=$2', [req.params.id, req.user.id]); if (!row.rowCount) return res.status(404).json({ error: 'Nota no encontrada' }); res.status(204).end(); } catch (error) { next(error); } });

app.get('/me', authenticate, async (req, res, next) => { try { const user = (await query('SELECT id,email,name,role,sensitive_data FROM users WHERE id=$1', [req.user.id])).rows[0]; res.json({ user: { ...user, sensitiveData: user.sensitive_data ? `***-***-${decrypt(user.sensitive_data).slice(-4)}` : null } }); } catch (error) { next(error); } });
app.get('/admin/users', authenticate, requireRole('admin'), async (_req, res, next) => { try { const rows = await query('SELECT id,email,name,role,created_at FROM users ORDER BY created_at DESC'); res.json({ users: rows.rows }); } catch (error) { next(error); } });
app.patch('/admin/users/:id/role', authenticate, requireRole('admin'), async (req, res, next) => {
  try {
    const input = z.object({ role: z.enum(['user', 'admin']) }).parse(req.body);
    const row = await query('UPDATE users SET role=$1 WHERE id=$2 RETURNING id,email,name,role', [input.role, req.params.id]);
    if (!row.rowCount) return res.status(404).json({ error: 'Usuario no encontrado' });
    await recordSecurityEvent('role_changed', req, req.user.id, { targetUserId: req.params.id, role: input.role });
    return res.json({ user: row.rows[0] });
  } catch (error) { next(error); }
});
app.get('/admin/events', authenticate, requireRole('admin'), async (_req, res, next) => { try { const rows = await query('SELECT id,event_type,user_id,ip,metadata,created_at FROM security_events ORDER BY created_at DESC LIMIT 200'); res.json({ events: rows.rows }); } catch (error) { next(error); } });

app.use((error, req, res, _next) => { logger.error({ err: error, path: req.path }, 'request failed'); if (error instanceof z.ZodError) return res.status(400).json({ error: 'Datos inválidos', details: error.issues.map((i) => i.path.join('.')) }); res.status(500).json({ error: 'Error interno del servidor' }); });
export default app;
