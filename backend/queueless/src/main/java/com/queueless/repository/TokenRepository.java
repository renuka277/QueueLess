
package com.queueless.repository;

import com.queueless.entity.Token;
import com.queueless.entity.TokenStatus;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface TokenRepository extends JpaRepository<Token, Long> {

    List<Token> findByBranchServiceIdAndStatusOrderByGeneratedAtAsc(
        Long branchServiceId,
        TokenStatus status
    );
    Optional<Token> findByTokenIdAndUserId(
    Long tokenId,
    Long userId
);
long countByBranchServiceIdAndStatus(
        Long branchServiceId,
        TokenStatus status
);

long countByBranchServiceIdAndStatusAndGeneratedAtBefore(
    Long branchServiceId,
    TokenStatus status,
    LocalDateTime generatedAt
);
    List<Token> findByUserIdOrderByGeneratedAtDesc(Long userId);

    long countByBranchServiceIdAndGeneratedAtBetween(
        Long branchServiceId,
        LocalDateTime start,
        LocalDateTime end
    );

    @Query("""
        SELECT COUNT(t)
        FROM Token t
        WHERE t.branchServiceId = :branchServiceId
        AND t.status IN :statuses
        AND t.generatedAt <= :generatedAt
    """)
    long countActiveQueue(
        @Param("branchServiceId") Long branchServiceId,
        @Param("statuses") List<TokenStatus> statuses,
        @Param("generatedAt") LocalDateTime generatedAt
    );
    List<Token> findAllByOrderByGeneratedAtDesc();
}
