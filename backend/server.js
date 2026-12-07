import { env, validateEnv } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { ensureBaseCatalog, seedOptionalDemoData } from './utils/seed.js';
import { createApp } from './app.js';

async function startServer() {
  validateEnv();
  await connectDatabase();
  await ensureBaseCatalog();

  if (env.seedDemoData) {
    await seedOptionalDemoData();
    console.log('[Seed] Optional sample demo records verified.');
  }

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`[Server] GreenCity Global API listening on port ${env.port} (${env.nodeEnv})`);
  });

  const shutdown = async () => {
    console.log('[Server] Shutting down gracefully...');
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch((err) => {
  console.error('[Startup Error]', err);
  process.exit(1);
});
