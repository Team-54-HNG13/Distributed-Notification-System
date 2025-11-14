# Email Service for Distributed Notification Systems ✉️

## Overview
This **Email Service** is a robust Spring Boot application designed to handle asynchronous email notifications within a larger distributed system. It leverages RabbitMQ for reliable message queuing, Spring Data JPA with PostgreSQL for persistent logging of email events, and JavaMailSender to dispatch emails efficiently. The service ensures idempotent processing of notification requests and provides a clear API for monitoring email delivery logs.

## Features
*   **Spring Boot**: Rapid application development and deployment with an embedded server.
*   **RabbitMQ Integration**: Asynchronous processing of email requests via a message queue, enhancing scalability and reliability.
*   **PostgreSQL Persistence**: Stores email delivery logs, including status and error details, using Spring Data JPA.
*   **Idempotent Email Sending**: Prevents duplicate email dispatches for the same request ID.
*   **Mailgun SMTP**: Configured for external email sending via a robust SMTP provider.
*   **Health Endpoint**: Provides a simple `/health` check for service monitoring.
*   **Docker & Docker Compose**: Containerized setup for consistent development and deployment environments.
*   **OpenAPI Documentation**: Automatic API documentation generation via SpringDoc for easy API exploration.

## Getting Started

### Installation
To get this project up and running on your local machine, follow these steps:

1.  **Clone the Repository**:
    ```bash
    git clone https://github.com/Team-54-HNG13/Distributed-Notification-System.git
    cd email-service # Assuming this is a subfolder in the cloned repo
    ```
2.  **Build the Project**:
    Navigate to the `email-service` directory and build the Spring Boot application using Maven.
    ```bash
    ./mvnw clean package
    ```
3.  **Run with Docker Compose**:
    Ensure Docker is installed and running. The `docker-compose.yml` file sets up the email service and its dependencies (e.g., a RabbitMQ instance and PostgreSQL database, if configured locally).
    ```bash
    docker-compose up --build
    ```
    This command will build the Docker image for the email service and start all defined services.

### Environment Variables
The application relies on several environment variables for configuration, particularly for database, mail, and RabbitMQ connections. These are typically set in `application.properties`, `docker-compose.yml`, or directly in your deployment environment.

| Variable Name                                  | Example Value                                       | Description                                       |
| :--------------------------------------------- | :-------------------------------------------------- | :------------------------------------------------ |
| `SERVER_PORT`                                  | `8082`                                              | Port on which the Spring Boot application runs.   |
| `SPRING_DATASOURCE_URL`                        | `jdbc:postgresql://localhost:5432/email_service_db` | JDBC URL for the PostgreSQL database.             |
| `SPRING_DATASOURCE_USERNAME`                   | `user`                                              | Database username.                                |
| `SPRING_DATASOURCE_PASSWORD`                   | `password`                                          | Database password.                                |
| `SPRING_JPA_HIBERNATE_DDL_AUTO`                | `update`                                            | Hibernate DDL generation strategy.                |
| `SPRING_JPA_SHOW_SQL`                          | `true`                                              | Enable logging of SQL statements.                 |
| `SPRING_MAIL_HOST`                             | `smtp.mailgun.org`                                  | SMTP server host for sending emails.              |
| `SPRING_MAIL_PORT`                             | `587`                                               | SMTP server port.                                 |
| `SPRING_MAIL_USERNAME`                         | `postmaster@yourdomain.com`                         | Username for SMTP authentication.                 |
| `SPRING_MAIL_PASSWORD`                         | `your_mailgun_password`                             | Password for SMTP authentication.                 |
| `SPRING_MAIL_PROPERTIES_MAIL_SMTP_AUTH`        | `true`                                              | Enable SMTP authentication.                       |
| `SPRING_MAIL_PROPERTIES_MAIL_SMTP_STARTTLS_ENABLE` | `true`                                              | Enable STARTTLS for secure SMTP communication.    |
| `RABBITMQ_HOST`                                | `localhost`                                         | Hostname of the RabbitMQ server.                  |
| `RABBITMQ_PORT`                                | `5672`                                              | Port of the RabbitMQ server.                      |
| `RABBITMQ_USER`                                | `guest`                                             | Username for RabbitMQ authentication.             |
| `RABBITMQ_PASSWORD`                            | `guest`                                             | Password for RabbitMQ authentication.             |

## API Documentation
The API is designed to be self-documenting through OpenAPI (Swagger UI). Once the service is running, you can access the Swagger UI at `http://localhost:8082/swagger-ui.html`.

### Base URL
`http://localhost:8082`

### Endpoints

#### `GET /health`
Provides a simple health check to determine the service's operational status.

**Request**:
No request body required.

**Response**:
```json
{
  "status": "UP",
  "timestamp": "2023-10-27T10:30:00.000Z"
}
```

**Errors**:
- `500 Internal Server Error`: Service is unhealthy or encountering issues.

#### `GET /emails`
Retrieves a list of all email logs recorded by the service.

**Request**:
No request body required.

**Response**:
```json
[
  {
    "id": "e4a8b7c2-d3f1-4e0a-9c5b-6f8d1a2b3c4d",
    "requestId": "req-12345",
    "userId": "user-abc",
    "templateCode": "WELCOME_EMAIL",
    "status": "delivered",
    "timestamp": "2023-10-27T09:00:00.000Z",
    "error": null
  },
  {
    "id": "f5b9c8d3-e4a1-4f1b-8d6c-7g9e2b3c4d5e",
    "requestId": "req-67890",
    "userId": "user-xyz",
    "templateCode": "PASSWORD_RESET",
    "status": "failed",
    "timestamp": "2023-10-27T09:05:00.000Z",
    "error": "Authentication failed"
  }
]
```

**Errors**:
- `500 Internal Server Error`: An issue occurred while retrieving email logs from the database.

#### `GET /emails/{requestId}`
Retrieves a specific email log by its unique request ID.

**Request**:
No request body required.
**Path Parameters**:
- `requestId` (String): The unique identifier for the email request.

**Response**:
```json
{
  "id": "e4a8b7c2-d3f1-4e0a-9c5b-6f8d1a2b3c4d",
  "requestId": "req-12345",
  "userId": "user-abc",
  "templateCode": "WELCOME_EMAIL",
  "status": "delivered",
  "timestamp": "2023-10-27T09:00:00.000Z",
  "error": null
}
```

**Errors**:
- `404 Not Found`: No email log found for the provided `requestId`.
- `500 Internal Server Error`: An issue occurred while retrieving the email log from the database.

## Usage
The Email Service primarily functions as a message consumer, listening for `NotificationRequest` messages on a RabbitMQ queue.

1.  **Start the Service**:
    Ensure the service is running, ideally via Docker Compose as described in the installation.
    ```bash
    docker-compose up
    ```

2.  **Publish a Notification Request**:
    A `NotificationRequest` message must be published to the `email.queue` on RabbitMQ. This would typically be done by another microservice in the distributed notification system. The `NotificationConsumer` in this service is configured to listen to this queue.

    Example `NotificationRequest` JSON payload that another service would send to RabbitMQ:
    ```json
    {
      "notification_type": "email",
      "user_id": "user-456",
      "template_code": "ACCOUNT_ACTIVATION",
      "variables": {
        "name": "Alice",
        "activation_link": "https://example.com/activate/123"
      },
      "request_id": "unique-req-001",
      "priority": 1,
      "metadata": {
        "channel": "web_signup"
      }
    }
    ```
    Upon receiving such a message, the `NotificationConsumer` will process it, construct an email, send it using `EmailSenderService`, and log the outcome in the PostgreSQL database.

3.  **Monitor Health**:
    You can check the service's health endpoint:
    ```bash
    curl http://localhost:8082/health
    ```

4.  **View Email Logs**:
    To retrieve all email logs:
    ```bash
    curl http://localhost:8082/emails
    ```
    To retrieve a specific email log by its request ID:
    ```bash
    curl http://localhost:8082/emails/unique-req-001
    ```

## Technologies Used

| Technology         | Version    | Description                                       |
| :----------------- | :--------- | :------------------------------------------------ |
| **Java**           | 17         | Primary programming language.                     |
| **Spring Boot**    | 3.5.7      | Framework for building robust, scalable services. |
| **Maven**          | 3.9.9      | Dependency management and build automation.       |
| **RabbitMQ**       | Latest     | Message broker for asynchronous communication.    |
| **PostgreSQL**     | Latest     | Relational database for persistent storage.       |
| **Spring Data JPA**| Included   | Simplified database access layer.                 |
| **JavaMailSender** | Included   | Spring's email sending abstraction.               |
| **Lombok**         | Included   | Reduces boilerplate code.                         |
| **SpringDoc OpenAPI** | 2.6.0    | Automated API documentation (Swagger UI).         |
| **Docker**         | Latest     | Containerization platform.                        |
| **Docker Compose** | Latest     | Tool for defining and running multi-container Docker applications. |

## Contributing
Contributions are welcome! Please follow these guidelines:

*   ✨ **Fork the Repository**: Start by forking the project to your GitHub account.
*   🌿 **Create a Feature Branch**: Make your changes in a new branch (e.g., `feature/add-new-email-template`).
*   🚀 **Implement Your Changes**: Write clean, concise code following existing conventions.
*   🧪 **Write Tests**: Ensure your changes are well-tested.
*   📝 **Update Documentation**: If applicable, update the README or other documentation.
*   🤝 **Submit a Pull Request**: Open a pull request against the `main` branch, describing your changes in detail.

## License
No explicit license file was found in the repository. Users are advised to clarify licensing with the project maintainers.

## Author Info
Developed by a dedicated team as part of the HNG internship.

*   **LinkedIn**: [Your LinkedIn Profile](https://linkedin.com/in/your_username)
*   **Twitter**: [Your Twitter Profile](https://twitter.com/your_username)
*   **Portfolio**: [Your Portfolio Website](https://yourportfolio.com)

---
[![Readme was generated by Dokugen](https://img.shields.io/badge/Readme%20was%20generated%20by-Dokugen-brightgreen)](https://www.npmjs.com/package/dokugen)