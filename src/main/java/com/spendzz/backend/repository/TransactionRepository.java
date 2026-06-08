package com.spendzz.backend.repository;

import com.spendzz.backend.model.Transaction;
import com.spendzz.backend.model.TransactionStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.Optional;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    Optional<Transaction> findByReferenceId(String referenceId);

    Page<Transaction> findBySenderWalletIdOrderByTimestampDesc(Long senderWalletId, Pageable pageable);

    Page<Transaction> findByReceiverWalletIdOrderByTimestampDesc(Long receiverWalletId, Pageable pageable);

    @Query("SELECT t FROM Transaction t WHERE (t.senderWalletId = :walletId OR t.receiverWalletId = :walletId) ORDER BY t.timestamp DESC")
    Page<Transaction> findByWalletIdOrderByTimestampDesc(@Param("walletId") Long walletId, Pageable pageable);

    Page<Transaction> findByStatusOrderByTimestampDesc(TransactionStatus status, Pageable pageable);

    @Query("SELECT t FROM Transaction t WHERE t.timestamp BETWEEN :startTime AND :endTime AND t.status = :status ORDER BY t.timestamp DESC")
    Page<Transaction> findTransactionsByDateRangeAndStatus(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime,
            @Param("status") TransactionStatus status,
            Pageable pageable
    );
}
