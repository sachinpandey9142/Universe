import http from 'http';
import { createApp } from './app';
import { connectDatabase } from './config/db';
import { connectRedis } from './config/redis';
import { env } from './config/env';
import { logger } from './utils/logger';
import { createSocketServer } from './sockets';

async function bootstrap() {
  await connectDatabase();
  await connectRedis();

  const app = createApp();
  const server = http.createServer(app);
  createSocketServer(server);

  server.listen(env.port, () => {
    logger.info(`CampusHub API listening on port ${env.port}`);
  });
}

void bootstrap();
