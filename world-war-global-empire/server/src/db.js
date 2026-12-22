import pg from 'pg';
import { config } from './config.js';
const { Pool } = pg;
export const pool = new Pool({
  connectionString: config.databaseUrl || undefined,
  ssl: config.pgSsl ? { rejectUnauthorized: true } : undefined,
  max: 10, idleTimeoutMillis: 30000
});
pool.on('error', e => console.error('PostgreSQL pool error:', e));