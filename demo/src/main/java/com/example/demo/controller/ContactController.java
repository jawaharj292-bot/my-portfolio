package com.example.demo.controller;

import com.example.demo.dto.ContactRequest;
import com.example.demo.model.ContactMessage;
import com.example.demo.repository.ContactMessageRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * REST controller that validates and stores portfolio contact form submissions in MySQL.
 */
@RestController
@RequestMapping("/api/contact")
public class ContactController {

    private final ContactMessageRepository contactMessageRepository;

    public ContactController(ContactMessageRepository contactMessageRepository) {
        this.contactMessageRepository = contactMessageRepository;
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> submitContactMessage(
            @Valid @RequestBody ContactRequest request) {
        ContactMessage entity = new ContactMessage(
                request.name().trim(),
                request.email().trim(),
                request.subject().trim(),
                request.message().trim()
        );

        ContactMessage saved = contactMessageRepository.save(entity);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("status", "saved");
        response.put("id", saved.getId());
        response.put("message", "Your message has been validated and saved to the database.");
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidationErrors(
            MethodArgumentNotValidException ex) {
        Map<String, String> fieldErrors = new LinkedHashMap<>();
        for (FieldError error : ex.getBindingResult().getFieldErrors()) {
            fieldErrors.putIfAbsent(error.getField(), error.getDefaultMessage());
        }

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("status", "invalid");
        response.put("message", "Please fix the highlighted fields and try again.");
        response.put("fields", fieldErrors);
        return ResponseEntity.badRequest().body(response);
    }
}
