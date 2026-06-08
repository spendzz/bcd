package com.spendzz.backend.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TransferRequest {
    @NotBlank(message = "Sender user ID cannot be blank")
    @Size(min = 1, max = 50, message = "Sender user ID must be between 1 and 50 characters")
    private String senderUserId;

    @NotBlank(message = "Receiver user ID cannot be blank")
    @Size(min = 1, max = 50, message = "Receiver user ID must be between 1 and 50 characters")
    private String receiverUserId;

    @NotNull(message = "Amount cannot be null")
    @DecimalMin(value = "0.01", message = "Amount must be greater than 0")
    @DecimalMax(value = "99999999.99", message = "Amount exceeds maximum limit")
    private BigDecimal amount;

    @NotBlank(message = "Currency cannot be blank")
    @Pattern(regexp = "^[A-Z]{3}$", message = "Currency must be a valid 3-letter code")
    private String currency;

    @Size(max = 255, message = "Description cannot exceed 255 characters")
    private String description;

    @Size(max = 100, message = "Reference ID cannot exceed 100 characters")
    private String referenceId;
}
