import Fastify from 'fastify';
import swagger from '@fastify/swagger';
import swaggerUI from '@fastify/swagger-ui';

const fastify = Fastify();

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

fastify.get('/health', async () => ({ status: 'ok' }));

await fastify.listen({ port: 4000 });
