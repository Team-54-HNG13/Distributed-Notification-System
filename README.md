# Distributed Notification System 🔔

## Overview
This project presents a robust, scalable microservices-based system designed for managing and sending various types of notifications (email and push). Built with Python, Java, Node.js, and TypeScript, it leverages FastAPI, Spring Boot, Fastify, and NestJS, alongside PostgreSQL, Redis, and RabbitMQ, to ensure efficient, reliable, and observable notification delivery.

## Features
-   **API Gateway**: Centralized entry point for all notification requests, handling authentication, rate limiting, and request routing.
-   **User Management**: Dedicated service for user registration, authentication, and managing notification preferences and device tokens.
-   **Template Management**: Service for creating, storing, and rendering dynamic notification templates.
-   **Email Service**: Consumes email messages from RabbitMQ and dispatches them via an SMTP provider, logging delivery status.
-   **Push Notification Service**: Consumes push messages from RabbitMQ and sends them to mobile devices using Firebase Cloud Messaging (FCM).
-   **Scalability & Resilience**: Implements circuit breakers, retries, and dead-letter queues to enhance fault tolerance and ensure high availability.
-   **Rate Limiting**: Protects backend services from abuse and ensures fair usage for all users.
-   **Idempotency**: Prevents duplicate processing of notification requests.
-   **Observability**: Integrated health checks, metrics (Prometheus format), and structured logging for comprehensive monitoring.
-   **Persistent Storage**: Utilizes PostgreSQL for reliable data storage for user and template data, and Redis for caching and rate-limiting data.
-   **Asynchronous Processing**: Employs RabbitMQ for asynchronous message queuing, decoupling services and improving responsiveness.

## Getting Started
To get this distributed notification system up and running locally, follow these steps.

### Installation
1.  **Clone the Repository**:
    ```bash
    git clone https://github.com/Team-54-HNG13/Distributed-Notification-System.git
    cd Distributed-Notification-System
    ```

2.  **Build and Run with Docker Compose**:
    Ensure Docker and Docker Compose are installed on your system.
    ```bash
    docker compose up --build -d
    ```
    This command will build all service images, set up PostgreSQL, Redis, and RabbitMQ, and start all containers in detached mode.

3.  **Verify Services**:
    After the containers are up, you can check their health:
    ```bash
    docker compose ps
    ```
    All services should show `Up` status.

### Environment Variables
Each service requires specific environment variables for configuration. These are primarily defined in their respective `Dockerfile`s or `docker-compose.yml` files, or `application.properties` for Java. Below are the key variables you might need to adjust or provide if not using the provided Docker setup or for external deployment:

#### Global / `docker-compose.yml`
-   `POSTGRES_USER`: Database username for PostgreSQL (e.g., `admin`).
-   `POSTGRES_PASSWORD`: Database password for PostgreSQL (e.g., `admin123`).
-   `POSTGRES_DB`: Database name for PostgreSQL (e.g., `notifications`, `templates_db`, `user_service_db`).

#### API Gateway
-   `JWT_SECRET`: Secret key for JWT token verification (e.g., `local_secret_key`).
-   `USER_SERVICE_URL`: URL of the User Service (e.g., `http://user-service:3001`).
-   `TEMPLATE_SERVICE_URL`: URL of the Template Service (e.g., `http://template-service:3004`).
-   `REDIS_URL`: URL for Redis connection (e.g., `redis://distsys_redis:6379`).
-   `RABBITMQ_URL`: URL for RabbitMQ connection (e.g., `amqp://guest:guest@distsys_rabbitmq:5672/`).
-   `RABBITMQ_MGMT`: RabbitMQ management API URL (e.g., `http://distsys_rabbitmq:15672/api`).
-   `RABBITMQ_USER`: RabbitMQ username (e.g., `guest`).
-   `RABBITMQ_PASS`: RabbitMQ password (e.g., `guest`).

#### User Service
-   `PORT`: Port for the User Service (default `3001`).
-   `POSTGRES_HOST`: PostgreSQL host (e.g., `postgres`).
-   `POSTGRES_PORT`: PostgreSQL port (e.g., `5432`).
-   `POSTGRES_USER`: PostgreSQL username (e.g., `postgres`).
-   `POSTGRES_PASSWORD`: PostgreSQL password (e.g., `password`).
-   `POSTGRES_DB`: PostgreSQL database name (e.g., `user_service_db`).
-   `JWT_SECRET`: Secret key for JWT token generation and verification (e.g., `local_secret_keyssssss`).

#### Email Service
-   `SERVER_PORT`: Port for the Email Service (default `8082`).
-   `SPRING_DATASOURCE_URL`: PostgreSQL connection string (e.g., `jdbc:postgresql://postgres:5432/email_service_db`).
-   `SPRING_DATASOURCE_USERNAME`: PostgreSQL username (e.g., `root`).
-   `SPRING_DATASOURCE_PASSWORD`: PostgreSQL password (e.g., `ubPm3XV72UkT68WcjaL54qGJE10FIny9`).
-   `SPRING_JPA_HIBERNATE_DDL_AUTO`: Hibernate DDL strategy (e.g., `update`).
-   `SPRING_JPA_SHOW_SQL`: Enable/disable SQL logging (e.g., `true`).
-   `SPRING_MAIL_HOST`: SMTP host (e.g., `sandboxb6cdfe5fa25841b28421033fded14a3b.mailgun.org`).
-   `SPRING_MAIL_PORT`: SMTP port (e.g., `587`).
-   `SPRING_MAIL_USERNAME`: SMTP username.
-   `SPRING_MAIL_PASSWORD`: SMTP password.
-   `SPRING_MAIL_PROPERTIES_MAIL_SMTP_AUTH`: SMTP authentication (e.g., `true`).
-   `SPRING_MAIL_PROPERTIES_MAIL_SMTP_STARTTLS_ENABLE`: SMTP STARTTLS (e.g., `true`).
-   `RABBITMQ_HOST`: RabbitMQ host (e.g., `rabbitmq`).
-   `RABBITMQ_PORT`: RabbitMQ port (e.g., `5672`).
-   `RABBITMQ_USER`: RabbitMQ username (e.g., `guest`).
-   `RABBITMQ_PASSWORD`: RabbitMQ password (e.g., `guest`).

#### Push Service
-   `RABBITMQ_URL`: URL for RabbitMQ connection (e.g., `amqp://guest:guest@rabbitmq:5672/`).
-   `GATEWAY_URL`: URL of the API Gateway (e.g., `http://api-gateway:8000`).
-   `USER_SERVICE_URL`: URL of the User Service (e.g., `http://user-service:3001`).
-   `TEMPLATE_SERVICE_URL`: URL of the Template Service (e.g., `http://template-service:3004`).
-   `FCM_CREDENTIALS_B64`: Base64 encoded Firebase service account credentials JSON.
-   `FCM_CREDENTIALS`: Path to Firebase service account credentials JSON file (e.g., `fcm-credentials.json`).

#### Template Service
-   `PORT`: Port for the Template Service (default `3004`).
-   `DATABASE_URL`: PostgreSQL connection string (e.g., `postgresql://postgres:password@postgres:5432/templates_db`).

## API Documentation

### Base URL

The API Gateway is the primary entry point for external communication.
-   **API Gateway**: `http://localhost:8000`
-   **User Service (Internal)**: `http://localhost:3001`
-   **Email Service (Internal)**: `http://localhost:8082`
-   **Template Service (Internal)**: `http://localhost:3004`
-   **Push Service (Internal)**: `http://localhost:8003`

### Endpoints

---

#### API Gateway Endpoints (`http://localhost:8000`)

#### GET /health
**Overview**: Checks the health and uptime of the API Gateway.
**Request**:
No payload required.
**Response**:
```json
{
  "status": "healthy",
  "uptime": 12345.678
}
```
**Errors**:
-   `500 Internal Server Error`: Generic server error.

#### GET /metrics
**Overview**: Provides system metrics in Prometheus format, including publish counts, error rates, average response times, and RabbitMQ queue statistics.
**Request**:
No payload required.
**Response**:
```json
{
  "publish_count": 10,
  "error_count": 0,
  "error_rate": 0.0,
  "avg_response_time_ms": 15.23,
  "queue_stats": {
    "email.queue": {
      "queue_length": 0,
      "messages_ready": 0,
      "consumers": 1,
      "publish_rate": 0.0,
      "ack_rate": 0.0,
      "lag": 0
    },
    "push.queue": {
      "queue_length": 0,
      "messages_ready": 0,
      "consumers": 1,
      "publish_rate": 0.0,
      "ack_rate": 0.0,
      "lag": 0
    },
    "failed.queue": {
      "queue_length": 0,
      "messages_ready": 0,
      "consumers": 0,
      "publish_rate": 0.0,
      "ack_rate": 0.0,
      "lag": 0
    }
  },
  "uptime_seconds": 12345.678
}
```
**Errors**:
-   `500 Internal Server Error`: Generic server error or issues fetching RabbitMQ stats.

#### POST /api/v1/notifications/
**Overview**: Sends a new notification (email or push) to a specified user using a template. Requires a valid JWT.
**Request**:
```json
{
  "notification_type": "email",
  "user_id": "e8e8f5b2-55a4-4a3a-bf23-8efb8b2a1b92",
  "template_code": "welcome_email",
  "variables": {
    "name": "John Doe",
    "product": "Notification System"
  },
  "request_id": "unique-request-id-123",
  "priority": 1,
  "metadata": {
    "source": "web_app"
  }
}
```
**Response**:
```json
{
  "success": true,
  "data": {
    "notification_id": "a1b2c3d4-e5f6-7890-1234-567890abcdef"
  },
  "message": "Notification queued"
}
```
**Errors**:
-   `401 Unauthorized`: Invalid or missing JWT token.
-   `403 Forbidden`: User ID in payload does not match authenticated user, or rate limit exceeded.
-   `400 Bad Request`: Invalid template code, malformed request body.
-   `409 Conflict`: Duplicate `request_id` (idempotency key).
-   `503 Service Unavailable`: Upstream service (User or Template) is down or circuit breaker is open.
-   `500 Internal Server Error`: Failed to queue notification in RabbitMQ.

#### POST /api/v1/email/status/
**Overview**: Updates the status of an email notification. Typically called by the Email Service.
**Request**:
```json
{
  "notification_id": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
  "status": "delivered",
  "timestamp": "2024-01-01T12:00:00Z",
  "error": null
}
```
**Response**:
```json
{
  "success": true
}
```
**Errors**:
-   `422 Unprocessable Entity`: Invalid `status` enum value.

#### POST /api/v1/push/status/
**Overview**: Updates the status of a push notification. Typically called by the Push Service.
**Request**:
```json
{
  "notification_id": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
  "status": "failed",
  "timestamp": "2024-01-01T12:00:00Z",
  "error": "Device token expired"
}
```
**Response**:
```json
{
  "success": true
}
```
**Errors**:
-   `422 Unprocessable Entity`: Invalid `status` enum value.

#### GET /api/v1/notifications/{notification_id}
**Overview**: Retrieves the status of a specific notification.
**Request**:
Path parameter: `notification_id` (string, UUID format)
**Response**:
```json
{
  "success": true,
  "data": {
    "notification_id": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
    "user_id": "e8e8f5b2-55a4-4a3a-bf23-8efb8b2a1b92",
    "status": "delivered",
    "timestamp": "2024-01-01T12:05:00Z",
    "error": null
  },
  "message": "Status retrieved"
}
```
**Errors**:
-   `404 Not Found`: Notification with the given ID does not exist.

#### GET /api/v1/notifications/
**Overview**: Lists notifications. Requires a valid JWT. Supports filtering by `user_id` and pagination.
**Request**:
Query parameters:
-   `user_id`: Optional, UUID string to filter notifications by user.
-   `page`: Optional, integer, default 1.
-   `limit`: Optional, integer, default 20, max 100.
**Response**:
```json
{
  "success": true,
  "data": {
    "notifications": [
      {
        "notification_id": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
        "user_id": "e8e8f5b2-55a4-4a3a-bf23-8efb8b2a1b92",
        "status": "delivered",
        "timestamp": "2024-01-01T12:05:00Z",
        "error": null
      }
    ]
  },
  "message": "Retrieved",
  "meta": {
    "total": 1,
    "limit": 20,
    "page": 1,
    "total_pages": 1,
    "has_next": false,
    "has_previous": false
  }
}
```
**Errors**:
-   `401 Unauthorized`: Invalid or missing JWT token.
-   `403 Forbidden`: `user_id` query parameter does not match authenticated user.
-   `422 Unprocessable Entity`: Invalid query parameter types.

---

#### User Service Endpoints (`http://localhost:3001`)

#### GET /api/v1/health
**Overview**: Health check for the User Service.
**Request**:
No payload required.
**Response**:
```json
"Hello World! Health check passed."
```
**Errors**:
-   `500 Internal Server Error`: Generic server error.

#### POST /api/v1/user/register
**Overview**: Registers a new user with their name, email, password, and notification preferences.
**Request**:
```json
{
  "name": "John Doe",
  "email": "john.doe@example.com",
  "password": "StrongPassword123",
  "preferences": {
    "email": true,
    "push": false
  }
}
```
**Response**:
```json
{
  "success": true,
  "data": {
    "id": "e8e8f5b2-55a4-4a3a-bf23-8efb8b2a1b92",
    "name": "John Doe",
    "email": "john.doe@example.com",
    "push_token": null,
    "preferences": {
      "email": true,
      "push": false
    },
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  },
  "message": "User created successfully",
  "meta": {}
}
```
**Errors**:
-   `400 Bad Request`: User with this email already exists, or invalid input.
-   `500 Internal Server Error`: Database error or other server issues.

#### POST /api/v1/user/login
**Overview**: Authenticates a user and returns a JWT access token.
**Request**:
```json
{
  "email": "john.doe@example.com",
  "password": "StrongPassword123"
}
```
**Response**:
```json
{
  "success": true,
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VySWQiLCJlbWFpbCI6ImpvaG4uZG9lQGV4YW1wbGUuY29tIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjE1MTYyNDI2MjJ9.signature",
    "user_id": "e8e8f5b2-55a4-4a3a-bf23-8efb8b2a1b92"
  },
  "message": "Login successful",
  "meta": {}
}
```
**Errors**:
-   `404 Not Found`: User not found.
-   `401 Unauthorized`: Invalid credentials (email or password).

#### GET /api/v1/users
**Overview**: Retrieves a list of all registered users. Requires JWT authentication.
**Request**:
No payload required.
**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "e8e8f5b2-55a4-4a3a-bf23-8efb8b2a1b92",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "push_token": [
        "some_fcm_token"
      ],
      "preferences": {
        "email": true,
        "push": false
      },
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z"
    }
  ],
  "message": "Users retrieved successfully",
  "meta": {
    "total": 1
  }
}
```
**Errors**:
-   `401 Unauthorized`: Invalid or missing JWT token.
-   `500 Internal Server Error`: Database error.

#### GET /api/v1/user/{id}
**Overview**: Retrieves a single user's data by their ID. Requires JWT authentication.
**Request**:
Path parameter: `id` (UUID string)
**Response**:
```json
{
  "success": true,
  "data": {
    "id": "e8e8f5b2-55a4-4a3a-bf23-8efb8b2a1b92",
    "name": "John Doe",
    "email": "john.doe@example.com",
    "push_token": [
      "some_fcm_token"
    ],
    "preferences": {
      "email": true,
      "push": false
    },
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  },
  "message": "User retrieved successfully",
  "meta": {}
}
```
**Errors**:
-   `401 Unauthorized`: Invalid or missing JWT token.
-   `404 Not Found`: User not found.
-   `400 Bad Request`: Invalid ID format.

#### GET /api/v1/user/email/{email}
**Overview**: Retrieves a user's data by their email address. Requires JWT authentication.
**Request**:
Path parameter: `email` (string)
**Response**:
```json
{
  "success": true,
  "data": {
    "id": "e8e8f5b2-55a4-4a3a-bf23-8efb8b2a1b92",
    "name": "John Doe",
    "email": "john.doe@example.com",
    "push_token": null,
    "preferences": {
      "email": true,
      "push": false
    },
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  },
  "message": "User retrieved successfully",
  "meta": {}
}
```
**Errors**:
-   `401 Unauthorized`: Invalid or missing JWT token.
-   `404 Not Found`: User not found.
-   `400 Bad Request`: Invalid email format.

#### GET /api/v1/user/{userId}/push_tokens
**Overview**: Retrieves the push tokens for a specific user. Requires JWT authentication.
**Request**:
Path parameter: `userId` (UUID string)
**Response**:
```json
[
  "fcm_token_1",
  "fcm_token_2"
]
```
**Errors**:
-   `401 Unauthorized`: Invalid or missing JWT token.
-   `404 Not Found`: User not found.

#### GET /api/v1/user/{userId}/preferences
**Overview**: Retrieves the notification preferences for a specific user. Requires JWT authentication.
**Request**:
Path parameter: `userId` (UUID string)
**Response**:
```json
{
  "email": true,
  "push": false
}
```
**Errors**:
-   `401 Unauthorized`: Invalid or missing JWT token.
-   `404 Not Found`: User not found.

#### PATCH /api/v1/user/preferences/{id}
**Overview**: Updates a user's notification preferences or push tokens. Requires JWT authentication.
**Request**:
Path parameter: `id` (UUID string)
Payload:
```json
{
  "push_token": [
    "new_fcm_token_xyz"
  ],
  "preferences": {
    "email": false,
    "push": true
  }
}
```
**Response**:
```json
{
  "success": true,
  "data": {
    "id": "e8e8f5b2-55a4-4a3a-bf23-8efb8b2a1b92",
    "name": "John Doe",
    "email": "john.doe@example.com",
    "push_token": [
      "new_fcm_token_xyz"
    ],
    "preferences": {
      "email": false,
      "push": true
    },
    "created_at": "2024-01-01T00:00:00.000Z",
    "updated_at": "2024-01-01T00:00:00.000Z"
  },
  "message": "User updated successfully",
  "meta": {}
}
```
**Errors**:
-   `401 Unauthorized`: Invalid or missing JWT token.
-   `404 Not Found`: User not found.
-   `400 Bad Request`: Invalid update payload.

---

#### Template Service Endpoints (`http://localhost:3004`)

#### GET /health
**Overview**: Health check for the Template Service.
**Request**:
No payload required.
**Response**:
```json
{
  "success": true,
  "message": "Template service healthy",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```
**Errors**:
-   `500 Internal Server Error`: Generic server error.

#### GET /templates
**Overview**: Retrieves all stored templates.
**Request**:
No payload required.
**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Welcome Email",
      "language": "en",
      "content": "Hello {{name}}, welcome to {{product}}!",
      "created_at": "2024-01-01T00:00:00.000Z"
    }
  ],
  "message": "Templates fetched successfully",
  "meta": {
    "total": 1,
    "limit": 1,
    "page": 1,
    "total_pages": 1,
    "has_next": false,
    "has_previous": false
  }
}
```
**Errors**:
-   `500 Internal Server Error`: Database error.

#### GET /templates/:id
**Overview**: Retrieves a specific template by its ID.
**Request**:
Path parameter: `id` (integer)
**Response**:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Welcome Email",
    "language": "en",
    "content": "Hello {{name}}, welcome to {{product}}!",
    "created_at": "2024-01-01T00:00:00.000Z"
  },
  "message": "Template fetched successfully",
  "meta": {}
}
```
**Errors**:
-   `404 Not Found`: Template not found.
-   `500 Internal Server Error`: Database error.

#### POST /templates
**Overview**: Creates a new template.
**Request**:
```json
{
  "name": "Password Reset",
  "language": "en",
  "content": "Dear {{user}}, click here to reset your password: {{reset_link}}"
}
```
**Response**:
```json
{
  "success": true,
  "data": {
    "id": 2,
    "name": "Password Reset",
    "language": "en",
    "content": "Dear {{user}}, click here to reset your password: {{reset_link}}",
    "created_at": "2024-01-01T00:00:00.000Z"
  },
  "message": "Template created successfully",
  "meta": {}
}
```
**Errors**:
-   `400 Bad Request`: Missing required fields (`name`, `language`, `content`) or invalid input.
-   `500 Internal Server Error`: Database error.

#### PUT /templates/:id
**Overview**: Updates an existing template by its ID.
**Request**:
Path parameter: `id` (integer)
Payload:
```json
{
  "name": "Updated Welcome Email",
  "language": "en",
  "content": "Greetings {{name}}, welcome to our {{platform}}!"
}
```
**Response**:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Updated Welcome Email",
    "language": "en",
    "content": "Greetings {{name}}, welcome to our {{platform}}!",
    "created_at": "2024-01-01T00:00:00.000Z"
  },
  "message": "Template updated successfully",
  "meta": {}
}
```
**Errors**:
-   `404 Not Found`: Template not found.
-   `400 Bad Request`: Invalid input.
-   `500 Internal Server Error`: Database error.

#### DELETE /templates/:id
**Overview**: Deletes a template by its ID.
**Request**:
Path parameter: `id` (integer)
**Response**:
```json
{
  "success": true,
  "message": "Template deleted successfully",
  "meta": {}
}
```
**Errors**:
-   `404 Not Found`: Template not found.
-   `500 Internal Server Error`: Database error.

#### POST /templates/render
**Overview**: Renders a template with provided variables. Can take a `template_id` or `content` directly.
**Request**:
```json
{
  "template_id": 1,
  "variables": {
    "name": "Alice",
    "product": "Awesome App"
  }
}
```
OR
```json
{
  "content": "Hello {{user}} from {{company}}!",
  "variables": {
    "user": "Bob",
    "company": "Dokugen"
  }
}
```
**Response**:
```json
{
  "success": true,
  "data": {
    "rendered": "Hello Alice, welcome to Awesome App!"
  },
  "message": "Template rendered successfully",
  "meta": {}
}
```
**Errors**:
-   `400 Bad Request`: No template content or `template_id` provided, or invalid variables.
-   `404 Not Found`: Template with the given `template_id` not found.

---

#### Email Service Endpoints (`http://localhost:8082`)

#### GET /health
**Overview**: Health check for the Email Service.
**Request**:
No payload required.
**Response**:
```json
{
  "status": "UP",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```
**Errors**:
-   `500 Internal Server Error`: Generic server error.

#### GET /emails
**Overview**: Retrieves all email logs.
**Request**:
No payload required.
**Response**:
```json
[
  {
    "id": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
    "requestId": "unique-request-id-123",
    "userId": "e8e8f5b2-55a4-4a3a-bf23-8efb8b2a1b92",
    "templateCode": "welcome_email",
    "status": "delivered",
    "timestamp": "2024-01-01T12:00:00.000Z",
    "error": null
  }
]
```
**Errors**:
-   `500 Internal Server Error`: Database error.

#### GET /emails/{requestId}
**Overview**: Retrieves an email log by its request ID.
**Request**:
Path parameter: `requestId` (string)
**Response**:
```json
{
  "id": "a1b2c3d4-e5f6-7890-1234-567890abcdef",
  "requestId": "unique-request-id-123",
  "userId": "e8e8f5b2-55a4-4a3a-bf23-8efb8b2a1b92",
  "templateCode": "welcome_email",
  "status": "delivered",
  "timestamp": "2024-01-01T12:00:00.000Z",
  "error": null
}
```
**Errors**:
-   `404 Not Found`: Email log not found for the given `requestId`.
-   `500 Internal Server Error`: Database error.

---

## Contributing
We welcome contributions to enhance this Distributed Notification System! If you're looking to contribute, please follow these guidelines:

✨ **Fork the Repository**: Start by forking the project to your GitHub account.

🌿 **Create a New Branch**: Create a branch for your feature or bug fix. Use a descriptive name like `feat/new-auth-strategy` or `fix/email-bug`.

🛠️ **Make Your Changes**: Implement your changes, ensuring they align with the project's coding standards and architecture.

🧪 **Write Tests**: Add appropriate unit and integration tests for your changes. Ensure all existing tests pass.

📝 **Update Documentation**: If your changes introduce new features or modify existing ones, update the relevant documentation.

⬆️ **Commit and Push**: Commit your changes with a clear and concise message, then push them to your forked repository.

➡️ **Open a Pull Request**: Submit a pull request to the `main` branch of the original repository. Provide a detailed description of your changes and why they are necessary.

🙏 **Code Review**: Participate in the code review process and address any feedback from maintainers.

We appreciate your efforts to improve this project!

## License
This project is currently unlicensed. Please contact the author for licensing information.

## Author Info
**Benjamin**

-   LinkedIn: [https://linkedin.com/in/your_linkedin_username](https://linkedin.com/in/your_linkedin_username)
-   Twitter: [https://twitter.com/your_twitter_handle](https://twitter.com/your_twitter_handle)
-   Portfolio: [https://your-portfolio-website.com](https://your-portfolio-website.com)

---
[![Built with Docker](https://img.shields.io/badge/Built%20with-Docker-blue.svg?logo=docker)](https://www.docker.com/)
[![RabbitMQ](https://img.shields.io/badge/Message%20Broker-RabbitMQ-orange.svg?logo=rabbitmq)](https://www.rabbitmq.com/)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-05998D.svg?logo=fastapi)](https://fastapi.tiangolo.com/)
[![NestJS](https://img.shields.io/badge/Backend-NestJS-E0234E.svg?logo=nestjs)](https://nestjs.com/)
[![Spring Boot](https://img.shields.io/badge/Backend-Spring%20Boot-6DB33F.svg?logo=springboot)](https://spring.io/projects/spring-boot)
[![Fastify](https://img.shields.io/badge/Backend-Fastify-000000.svg?logo=fastify)](https://www.fastify.io/)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL-336791.svg?logo=postgresql)](https://www.postgresql.org/)
[![Redis](https://img.shields.io/badge/Cache-Redis-DC382D.svg?logo=redis)](https://redis.io/)
[![Python](https://img.shields.io/badge/Language-Python-3776AB.svg?logo=python)](https://www.python.org/)
[![Java](https://img.shields.io/badge/Language-Java-007396.svg?logo=openjdk)](https://www.java.com/)
[![Node.js](https://img.shields.io/badge/Language-Node.js-339933.svg?logo=node.js)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-3178C6.svg?logo=typescript)](https://www.typescriptlang.org/)

[![Readme was generated by Dokugen](https://img.shields.io/badge/Readme%20was%20generated%20by-Dokugen-brightgreen)](https://www.npmjs.com/package/dokugen)