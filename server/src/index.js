import http from 'node:http';
import { env } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { createApp } from './app.js';
import { registerGameListeners } from './events/gameListeners.js';
import { gameService } from './controllers/gameController.js';

async function main() {
  await connectDB();
  registerGameListeners();
  setInterval(() => gameService.sweepExpired().catch((err) => console.error('[game] sweep failed:', err)), 5 * 60 * 1000).unref();

  const server = http.createServer(createApp());
  server.listen(env.port, () => console.log(`[server] listening on http://localhost:${env.port}`));

  // Runs live in memory, so on shutdown bank them: players keep the points they have earned.
  let stopping = false;
  const shutdown = async (signal) => {
    if (stopping) return;
    stopping = true;
    console.log(`[server] ${signal} received, saving runs in progress...`);
    server.close();
    try {
      const saved = await gameService.bankAll();
      console.log(`[server] saved ${saved} run(s)`);
      await disconnectDB();
    } catch (err) {
      console.error('[server] shutdown error:', err);
    }
    process.exit(0);
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
