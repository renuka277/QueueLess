
package com.queueless.dto;

import com.queueless.entity.Token;

import java.time.LocalDateTime;

public record TokenResponse(
    Long tokenId,
    String tokenNumber,
    Long userId,
    Long branchServiceId,
    Integer queuePosition,
    String status,
    LocalDateTime generatedAt
) {
    public static TokenResponse from(Token token) {
        return new TokenResponse(
            token.getTokenId(),
            token.getTokenNumber(),
            token.getUserId(),
            token.getBranchServiceId(),
            token.getQueuePosition(),
            token.getStatus().name(),
            token.getGeneratedAt()
        );
    }
}
