import { TemplatesController } from '../controllers/templatesController.js';
import { templateSchema } from '../schemas/templateSchema.js';

async function templatesRoutes(fastify) {
  fastify.get('/templates', TemplatesController.getAll);
  fastify.get('/templates/by-name/:name', TemplatesController.getByName);
  fastify.get('/templates/:id', TemplatesController.getById);
  fastify.post('/templates', { schema: templateSchema }, TemplatesController.create);
  fastify.put('/templates/:id', { schema: templateSchema }, TemplatesController.update);
  fastify.delete('/templates/:id', TemplatesController.delete);
  fastify.post('/templates/render', {
    schema: {
      body: {
        type: 'object',
        properties: {
          template_id: { type: 'integer' },
          template_name: { type: 'string' },
          content: { type: 'string' },
          variables: { type: 'object', additionalProperties: true }
        },
        additionalProperties: false
      }
    }
  }, TemplatesController.render);
}

export default templatesRoutes;