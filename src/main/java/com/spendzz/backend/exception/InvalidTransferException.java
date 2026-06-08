package com.spendzz.backend.exception;

public class InvalidTransferException extends RuntimeException {
    private final String reason;

    public InvalidTransferException(String reason) {
        super(String.format("Invalid transfer operation: %s", reason));
        this.reason = reason;
    }

    public String getReason() {
        return reason;
    }
}
