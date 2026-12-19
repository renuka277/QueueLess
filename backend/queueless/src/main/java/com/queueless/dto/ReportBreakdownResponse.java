package com.queueless.dto;

public record ReportBreakdownResponse(
        Long id,
        String name,
        long totalTokens,
        long waitingTokens,
        long calledTokens,
        long servingTokens,
        long completedTokens,
        long cancelledTokens,
        long skippedTokens
) {
}