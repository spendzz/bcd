package com.spendzz.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.spendzz.backend.model.TransactionStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TransactionDTO {
    @JsonProperty("id")
    private Long id;

    @JsonProperty("senderWalletId")
    private Long senderWalletId;

    @JsonProperty("receiverWalletId")
    private Long receiverWalletId;

    @JsonProperty("amount")
    private BigDecimal amount;

    @JsonProperty("currency")
    private String currency;

    @JsonProperty("status")
    private TransactionStatus status;

    @JsonProperty("description")
    private String description;

    @JsonProperty("timestamp")
    private LocalDateTime timestamp;

    @JsonProperty("referenceId")
    private String referenceId;
}
