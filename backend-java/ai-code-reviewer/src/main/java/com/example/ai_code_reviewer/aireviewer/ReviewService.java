package com.example.ai_code_reviewer.aireviewer;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import java.util.Map;

@Service
public class ReviewService {

    // A simple tool for making HTTP requests in Spring
    private final RestTemplate restTemplate = new RestTemplate();

    // The address of the Python service you built in Phase 1
    private final String aiServiceUrl = "http://localhost:8000/review-code";

    public String getReviewFromAIService(String code) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        // This creates the JSON body: {"code": "your java code..."}
        Map<String, String> requestBody = Map.of("code", code);

        HttpEntity<Map<String, String>> entity = new HttpEntity<>(requestBody, headers);

        try {
            // Call the Python service and get the response
            Map<String, String> response = restTemplate.postForObject(aiServiceUrl, entity, Map.class);
            return response != null ? response.get("review") : "Error: No response from AI service.";
        } catch (Exception e) {
            // Basic error handling for when the Python service is down
            return "Error: Could not connect to the AI service. Is it running?";
        }
    }
}