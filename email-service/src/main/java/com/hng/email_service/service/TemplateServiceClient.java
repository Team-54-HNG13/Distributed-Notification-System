package com.hng.email_service.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.Map;

@Service
public class TemplateServiceClient {

    @Value("${template.service.url:http://template-service:3004}")
    private String templateServiceUrl;

    private final HttpClient httpClient = HttpClient.newHttpClient();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public record RenderedTemplate(String subject, String body) {}

    public RenderedTemplate render(String templateName, Map<String, Object> variables) {
        try {
            Map<String, Object> payload = Map.of(
                "template_name", templateName,
                "variables", variables
            );
            String requestBody = objectMapper.writeValueAsString(payload);

            HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(templateServiceUrl + "/templates/render"))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() != 200) {
                System.err.println("[TemplateServiceClient] Render failed for " + templateName + ": HTTP " + response.statusCode());
                return null;
            }

            JsonNode json = objectMapper.readTree(response.body());
            JsonNode data = json.path("data");
            String body = data.path("rendered").asText(null);
            String subject = data.path("subject").asText(null);

            return new RenderedTemplate(subject, body);

        } catch (Exception e) {
            System.err.println("[TemplateServiceClient] Error rendering template " + templateName + ": " + e.getMessage());
            return null;
        }
    }
}
