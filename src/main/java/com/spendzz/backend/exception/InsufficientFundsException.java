package com.spendzz.backend.exception;

import java.math.BigDecimal;

public class InsufficientFundsException extends RuntimeException {
    private final Long walletId;
    private final BigDecimal requiredAmount;
    private final BigDecimal availableBalance;

    public InsufficientFundsException(Long walletId, BigDecimal requiredAmount, BigDecimal availableBalance) {
        super(String.format("Insufficient funds in wallet %d. Required: %s, Available: %s",
            walletId, requiredAmount, availableBalance));
        this.walletId = walletId;
        this.requiredAmount = requiredAmount;
        this.availableBalance = availableBalance;
    }

    public Long getWalletId() {
        return walletId;
    }

    public BigDecimal getRequiredAmount() {
        return requiredAmount;
    }

    public BigDecimal getAvailableBalance() {
        return availableBalance;
    }
}
