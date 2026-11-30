import pg from 'pg';
import { config } from './config.js';

const { Pool } = pg;
export const pool = new Pool({
  connectionString: config.DATABASE_URL,
  max: 10,
  connectionTimeoutMillis: 10000,
  idleTimeoutMillis: 10000,
  ssl: config.NODE_ENV === 'production' || config.DATABASE_SSL === 'true' ? { rejectUnauthorized: true } : undefined
});
export const query = (text, params) => pool.query(text, params);
