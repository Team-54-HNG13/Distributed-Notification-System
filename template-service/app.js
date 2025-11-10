import Fastify from 'fastify';
import swagger from '@fastify/swagger';
import swaggerUI from '@fastify/swagger-ui';
import autoload from '@fastify/autoload';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

export default async function (fastify, opts) {
  await fastify.register(swagger, {
    openapi: {
      info: {
        title: 'Template Service',
        description: 'Manages templates and version history',
        version: '1.0.0',
      },
    },
  });

  await fastify.register(swaggerUI, { routePrefix: '/docs' });
  await fastify.register(autoload, {
    dir: join(__dirname, 'src/routes'),
    options: opts
  });
}
