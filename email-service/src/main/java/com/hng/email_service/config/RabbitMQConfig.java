package com.hng.email_service.config;

import org.springframework.amqp.core.*;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;


@Configuration
public class RabbitMQConfig {

    public static final String EMAIL_QUEUE = "email.queue";
    public static final String FAILED_QUEUE = "failed.queue";
    public static final String EXCHANGE = "notifications.direct";

    @Bean
    Queue emailQueue() {
        return QueueBuilder.durable(EMAIL_QUEUE)
                .withArgument("x-dead-letter-exchange", EXCHANGE) // notifications.direct
                .withArgument("x-dead-letter-routing-key", FAILED_QUEUE)
                .withArgument("x-max-priority", 3)
                .build();
    }


    @Bean
    Queue failedQueue() {
        return QueueBuilder.durable(FAILED_QUEUE).build();
    }

    @Bean
    DirectExchange exchange() {
        return new DirectExchange(EXCHANGE);
    }

    @Bean
    Binding binding(Queue emailQueue, DirectExchange exchange) {
        return BindingBuilder.bind(emailQueue).to(exchange).with(EMAIL_QUEUE);
    }
}
