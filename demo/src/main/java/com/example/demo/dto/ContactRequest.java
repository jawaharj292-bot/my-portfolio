package com.example.demo.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * Request payload for submitting a message from the portfolio contact form.
 */
public record ContactRequest(
        @NotBlank(message = "Please enter your name.")
        @Size(min = 2, max = 100, message = "Name must be between 2 and 100 characters.")
        String name,

        @NotBlank(message = "Please enter your email address.")
        @Email(message = "Please enter a valid email address.")
        @Size(max = 150, message = "Email must be 150 characters or fewer.")
        String email,

        @NotBlank(message = "Please enter a subject.")
        @Size(min = 3, max = 150, message = "Subject must be between 3 and 150 characters.")
        String subject,

        @NotBlank(message = "Please write a short message.")
        @Size(min = 10, max = 2000, message = "Message must be between 10 and 2000 characters.")
        String message
) {
}
