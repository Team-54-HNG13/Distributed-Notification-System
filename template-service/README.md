Template Service

Fastify-based Template microservice for the distributed notification system.

Features
CRUD templates (PostgreSQL)
Render templates with variables (e.g. `{{name}}`)
Health check endpoint
Dockerized with PostgreSQL (via docker-compose)
Separate modules for controllers, services, routes, utils, schemas

Quickstart
1. Copy `.env` and edit if needed.
2. Start stack:
   ```bash
   docker-compose up --build