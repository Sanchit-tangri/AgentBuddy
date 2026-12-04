import fs from 'fs/promises';
import path from 'path';
import { Pool } from 'pg';

let pool: Pool | null = null;

/**
 * Returns a shared PostgreSQL connection pool when DATABASE_URL is configured.
 */
export function getPool(): Pool | null {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return null;

  if (!pool) {
    pool = new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    });
  }

  return pool;
}

/**
 * Runs schema.sql idempotently on startup when PostgreSQL is configured.
 */
export async function ensureSchema(): Promise<void> {
  const pgPool = getPool();
  if (!pgPool) return;

  const schemaPath = path.resolve(__dirname, 'schema.sql');
  const sql = await fs.readFile(schemaPath, 'utf-8');
  await pgPool.query(sql);
}
