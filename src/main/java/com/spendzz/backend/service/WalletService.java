package com.spendzz.backend.service;

import com.spendzz.backend.dto.WalletDTO;
import com.spendzz.backend.exception.InsufficientFundsException;
import com.spendzz.backend.exception.InvalidTransferException;
import com.spendzz.backend.exception.ResourceNotFoundException;
import com.spendzz.backend.model.Wallet;
import com.spendzz.backend.repository.WalletRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Slf4j
@Service
@RequiredArgsConstructor
public class WalletService {

    private final WalletRepository walletRepository;
    private final RedisTemplate<String, Object> redisTemplate;

    private static final String WALLET_CACHE_PREFIX = "wallet:";

    @Cacheable(value = "wallets", key = "'user:' + #userId")
    @Transactional(readOnly = true)
    public WalletDTO getWalletByUserId(String userId) {
        log.debug("Fetching wallet for userId: {}", userId);
        Wallet wallet = walletRepository.findByUserId(userId)
            .orElseThrow(() -> new ResourceNotFoundException("Wallet", "userId", userId));
        return mapWalletToDTO(wallet);
    }

    @Cacheable(value = "wallets", key = "'id:' + #id")
    @Transactional(readOnly = true)
    public WalletDTO getWalletById(Long id) {
        log.debug("Fetching wallet for id: {}", id);
        Wallet wallet = walletRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Wallet", "id", id));
        return mapWalletToDTO(wallet);
    }

    @Transactional
    @CacheEvict(value = "wallets", allEntries = true)
    public WalletDTO createWallet(String userId, String currency, BigDecimal initialBalance) {
        log.info("Creating wallet for userId: {}", userId);

        if (walletRepository.findByUserId(userId).isPresent()) {
            throw new InvalidTransferException("Wallet already exists for userId: " + userId);
        }

        Wallet wallet = Wallet.builder()
            .userId(userId)
            .balance(initialBalance != null ? initialBalance : BigDecimal.ZERO)
            .currency(currency)
            .createdAt(LocalDateTime.now())
            .updatedAt(LocalDateTime.now())
            .build();

        Wallet savedWallet = walletRepository.save(wallet);
        log.info("Wallet created successfully for userId: {} with balance: {}", userId, initialBalance);

        return mapWalletToDTO(savedWallet);
    }

    @Transactional
    public WalletDTO transferBalance(String senderUserId, String receiverUserId, BigDecimal amount, String currency) {
        log.info("Initiating transfer from {} to {} for amount: {} {}", senderUserId, receiverUserId, amount, currency);

        validateTransfer(senderUserId, receiverUserId, amount, currency);

        Wallet senderWallet = walletRepository.findByUserIdForUpdate(senderUserId)
            .orElseThrow(() -> new ResourceNotFoundException("Sender Wallet", "userId", senderUserId));

        Wallet receiverWallet = walletRepository.findByUserIdForUpdate(receiverUserId)
            .orElseThrow(() -> new ResourceNotFoundException("Receiver Wallet", "userId", receiverUserId));

        performDeadlockPreventingTransfer(senderWallet, receiverWallet, amount, currency);

        log.info("Transfer completed successfully. Sender balance: {}, Receiver balance: {}",
            senderWallet.getBalance(), receiverWallet.getBalance());

        invalidateCaches(senderUserId, receiverUserId);

        return mapWalletToDTO(senderWallet);
    }

    private void performDeadlockPreventingTransfer(Wallet wallet1, Wallet wallet2, BigDecimal amount, String currency) {
        Wallet senderWallet;
        Wallet receiverWallet;

        if (wallet1.getId() < wallet2.getId()) {
            senderWallet = wallet1;
            receiverWallet = wallet2;
        } else {
            senderWallet = wallet2;
            receiverWallet = wallet1;
        }

        if (senderWallet.getBalance().compareTo(amount) < 0) {
            throw new InsufficientFundsException(senderWallet.getId(), amount, senderWallet.getBalance());
        }

        senderWallet.setBalance(senderWallet.getBalance().subtract(amount));
        receiverWallet.setBalance(receiverWallet.getBalance().add(amount));

        walletRepository.save(senderWallet);
        walletRepository.save(receiverWallet);
    }

    private void validateTransfer(String senderUserId, String receiverUserId, BigDecimal amount, String currency) {
        if (senderUserId.equals(receiverUserId)) {
            throw new InvalidTransferException("Cannot transfer to the same wallet");
        }

        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new InvalidTransferException("Transfer amount must be greater than zero");
        }

        if (currency == null || currency.length() != 3) {
            throw new InvalidTransferException("Invalid currency code");
        }
    }

    private void invalidateCaches(String senderUserId, String receiverUserId) {
        try {
            redisTemplate.delete(WALLET_CACHE_PREFIX + "user:" + senderUserId);
            redisTemplate.delete(WALLET_CACHE_PREFIX + "user:" + receiverUserId);
            log.debug("Cache invalidated for wallets");
        } catch (Exception e) {
            log.warn("Failed to invalidate cache: {}", e.getMessage());
        }
    }

    private WalletDTO mapWalletToDTO(Wallet wallet) {
        return WalletDTO.builder()
            .id(wallet.getId())
            .userId(wallet.getUserId())
            .balance(wallet.getBalance())
            .currency(wallet.getCurrency())
            .version(wallet.getVersion())
            .createdAt(wallet.getCreatedAt())
            .updatedAt(wallet.getUpdatedAt())
            .build();
    }
}
