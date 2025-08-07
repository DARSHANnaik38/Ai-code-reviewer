package com.example.ai_code_reviewer.aireviewer;

import com.fasterxml.jackson.databind.ObjectMapper; // <-- NEW IMPORT
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class ReviewController {

    @Autowired
    private ReviewService reviewService;

    // The ObjectMapper will correctly convert our Java String to a JSON String
    private final ObjectMapper objectMapper = new ObjectMapper();

    @GetMapping("/review")
    public SseEmitter getCodeReview(@RequestParam String code) {
        SseEmitter emitter = new SseEmitter(Long.MAX_VALUE);
        ExecutorService executor = Executors.newSingleThreadExecutor();

        executor.execute(() -> {
            try {
                // Get the review string (which might contain newlines, quotes, etc.)
                String review = reviewService.getReviewFromAIService(code);

                // --- THIS IS THE FIX ---
                // Use the ObjectMapper to safely convert the review string into a
                // valid JSON string, escaping all special characters like \n.
                String jsonReview = objectMapper.writeValueAsString(review);

                // Send the properly formatted JSON to the frontend
                emitter.send(SseEmitter.event().data(jsonReview));

                // The "[DONE]" signal is not JSON, so we send it as is.
                emitter.send(SseEmitter.event().data("[DONE]"));

                emitter.complete();

            } catch (IOException e) {
                emitter.completeWithError(e);
            }
        });
        executor.shutdown();
        return emitter;
    }
}