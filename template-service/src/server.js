import Fastify from 'fastify';
import { config } from 'dotenv';
import templatesRoutes from './routes/templates.js';
import healthRoute from './routes/health.js';
import { pool } from './db.js';

config();

const fastify = Fastify({ logger: true });
fastify.register(templatesRoutes);
fastify.register(healthRoute);

const shutdown = async () => {
  try {
    fastify.log.info('Shutting down server...');
    await fastify.close();
    await pool.end();
    process.exit(0);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

const start = async () => {
  try {
    const port = Number(process.env.PORT) || 3004;
    await fastify.listen({ port, host: '0.0.0.0' });
    fastify.log.info(` Template Service is running on port ${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
