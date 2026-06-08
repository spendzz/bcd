package com.spendzz.backend.service;

import com.spendzz.backend.dto.TransactionDTO;
import com.spendzz.backend.exception.InvalidTransferException;
import com.spendzz.backend.exception.ResourceNotFoundException;
import com.spendzz.backend.model.Transaction;
import com.spendzz.backend.model.TransactionStatus;
import com.spendzz.backend.repository.TransactionRepository;
import com.spendzz.backend.repository.WalletRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final WalletRepository walletRepository;

    @Transactional
    public TransactionDTO recordTransaction(Long senderWalletId, Long receiverWalletId, BigDecimal amount,
                                            String currency, String description) {
        log.info("Recording transaction from wallet {} to wallet {} for amount: {}",
            senderWalletId, receiverWalletId, amount);

        if (senderWalletId.equals(receiverWalletId)) {
            throw new InvalidTransferException("Cannot record transaction between same wallets");
        }

        String referenceId = generateReferenceId();

        Transaction transaction = Transaction.builder()
            .senderWalletId(senderWalletId)
            .receiverWalletId(receiverWalletId)
            .amount(amount)
            .currency(currency)
            .description(description)
            .status(TransactionStatus.SUCCESS)
            .referenceId(referenceId)
            .timestamp(LocalDateTime.now())
            .build();

        Transaction savedTransaction = transactionRepository.save(transaction);
        log.info("Transaction recorded successfully with reference ID: {}", referenceId);

        return mapTransactionToDTO(savedTransaction);
    }

    @Transactional(readOnly = true)
    public TransactionDTO getTransactionById(Long transactionId) {
        log.debug("Fetching transaction with id: {}", transactionId);
        Transaction transaction = transactionRepository.findById(transactionId)
            .orElseThrow(() -> new ResourceNotFoundException("Transaction", "id", transactionId));
        return mapTransactionToDTO(transaction);
    }

    @Transactional(readOnly = true)
    public TransactionDTO getTransactionByReferenceId(String referenceId) {
        log.debug("Fetching transaction with reference ID: {}", referenceId);
        Transaction transaction = transactionRepository.findByReferenceId(referenceId)
            .orElseThrow(() -> new ResourceNotFoundException("Transaction", "referenceId", referenceId));
        return mapTransactionToDTO(transaction);
    }

    @Transactional(readOnly = true)
    public Page<TransactionDTO> getTransactionsByWalletId(Long walletId, Pageable pageable) {
        log.debug("Fetching transactions for wallet: {}", walletId);

        walletRepository.findById(walletId)
            .orElseThrow(() -> new ResourceNotFoundException("Wallet", "id", walletId));

        Page<Transaction> transactions = transactionRepository.findByWalletIdOrderByTimestampDesc(walletId, pageable);
        return transactions.map(this::mapTransactionToDTO);
    }

    @Transactional(readOnly = true)
    public Page<TransactionDTO> getSenderTransactionHistory(Long senderWalletId, Pageable pageable) {
        log.debug("Fetching sent transactions for wallet: {}", senderWalletId);

        walletRepository.findById(senderWalletId)
            .orElseThrow(() -> new ResourceNotFoundException("Wallet", "id", senderWalletId));

        Page<Transaction> transactions = transactionRepository.findBySenderWalletIdOrderByTimestampDesc(senderWalletId, pageable);
        return transactions.map(this::mapTransactionToDTO);
    }

    @Transactional(readOnly = true)
    public Page<TransactionDTO> getReceiverTransactionHistory(Long receiverWalletId, Pageable pageable) {
        log.debug("Fetching received transactions for wallet: {}", receiverWalletId);

        walletRepository.findById(receiverWalletId)
            .orElseThrow(() -> new ResourceNotFoundException("Wallet", "id", receiverWalletId));

        Page<Transaction> transactions = transactionRepository.findByReceiverWalletIdOrderByTimestampDesc(receiverWalletId, pageable);
        return transactions.map(this::mapTransactionToDTO);
    }

    @Transactional(readOnly = true)
    public Page<TransactionDTO> getTransactionsByStatus(TransactionStatus status, Pageable pageable) {
        log.debug("Fetching transactions with status: {}", status);
        Page<Transaction> transactions = transactionRepository.findByStatusOrderByTimestampDesc(status, pageable);
        return transactions.map(this::mapTransactionToDTO);
    }

    @Transactional(readOnly = true)
    public Page<TransactionDTO> getTransactionsByDateRange(LocalDateTime startTime, LocalDateTime endTime,
                                                           TransactionStatus status, Pageable pageable) {
        log.debug("Fetching transactions from {} to {} with status: {}", startTime, endTime, status);
        Page<Transaction> transactions = transactionRepository.findTransactionsByDateRangeAndStatus(startTime, endTime, status, pageable);
        return transactions.map(this::mapTransactionToDTO);
    }

    private String generateReferenceId() {
        return "TXN_" + System.currentTimeMillis() + "_" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    private TransactionDTO mapTransactionToDTO(Transaction transaction) {
        return TransactionDTO.builder()
            .id(transaction.getId())
            .senderWalletId(transaction.getSenderWalletId())
            .receiverWalletId(transaction.getReceiverWalletId())
            .amount(transaction.getAmount())
            .currency(transaction.getCurrency())
            .status(transaction.getStatus())
            .description(transaction.getDescription())
            .timestamp(transaction.getTimestamp())
            .referenceId(transaction.getReferenceId())
            .build();
    }
}
