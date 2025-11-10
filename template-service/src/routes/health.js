async function healthRoute(fastify) {
  fastify.get('/health', async () => ({
    success: true,
    message: 'Template service healthy',
    timestamp: new Date().toISOString()
  }));
}

export default healthRoute;