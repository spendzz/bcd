package com.spendzz.backend.controller;

import com.spendzz.backend.dto.ApiResponse;
import com.spendzz.backend.dto.TransferRequest;
import com.spendzz.backend.dto.WalletDTO;
import com.spendzz.backend.service.TransactionService;
import com.spendzz.backend.service.WalletService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/api/v1/wallets")
@RequiredArgsConstructor
public class WalletController {

    private final WalletService walletService;
    private final TransactionService transactionService;

    @PostMapping("/transfer")
    public ResponseEntity<ApiResponse<WalletDTO>> transferBalance(@Valid @RequestBody TransferRequest transferRequest) {
        log.info("Transfer request received from {} to {} for amount: {}",
            transferRequest.getSenderUserId(), transferRequest.getReceiverUserId(), transferRequest.getAmount());

        WalletDTO senderWallet = walletService.getWalletByUserId(transferRequest.getSenderUserId());
        WalletDTO receiverWallet = walletService.getWalletByUserId(transferRequest.getReceiverUserId());

        WalletDTO updatedSenderWallet = walletService.transferBalance(
            transferRequest.getSenderUserId(),
            transferRequest.getReceiverUserId(),
            transferRequest.getAmount(),
            transferRequest.getCurrency()
        );

        transactionService.recordTransaction(
            senderWallet.getId(),
            receiverWallet.getId(),
            transferRequest.getAmount(),
            transferRequest.getCurrency(),
            transferRequest.getDescription()
        );

        return ResponseEntity.ok(ApiResponse.success(
            updatedSenderWallet,
            "Transfer completed successfully"
        ));
    }

    @GetMapping("/{userId}")
    public ResponseEntity<ApiResponse<WalletDTO>> getWallet(@PathVariable String userId) {
        log.info("Fetching wallet for userId: {}", userId);
        WalletDTO wallet = walletService.getWalletByUserId(userId);
        return ResponseEntity.ok(ApiResponse.success(wallet, "Wallet retrieved successfully"));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<WalletDTO>> createWallet(
            @RequestParam String userId,
            @RequestParam String currency,
            @RequestParam(required = false) String initialBalance) {
        log.info("Creating wallet for userId: {}", userId);

        java.math.BigDecimal balance = null;
        if (initialBalance != null && !initialBalance.isEmpty()) {
            balance = new java.math.BigDecimal(initialBalance);
        }

        WalletDTO createdWallet = walletService.createWallet(userId, currency, balance);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success(createdWallet, "Wallet created successfully"));
    }
}
