import 'dotenv/config';
import app from './app';
import { ensureSchema } from './db/pool';

const port = Number(process.env.PORT) || 4000;

async function start(): Promise<void> {
  try {
    await ensureSchema();
    if (process.env.DATABASE_URL) {
      console.log('[server] PostgreSQL schema verified');
    }
  } catch (err) {
    console.error('[server] Failed to initialize PostgreSQL schema:', err);
    process.exit(1);
  }

  app.listen(port, () => {
    console.log(`[server] listening on http://localhost:${port}`);
  });
}

void start();
