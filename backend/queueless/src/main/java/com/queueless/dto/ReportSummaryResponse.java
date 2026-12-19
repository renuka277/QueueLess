package com.queueless.dto;

public record ReportSummaryResponse(
        long totalTokens,
        long waitingTokens,
        long calledTokens,
        long servingTokens,
        long completedTokens,
        long cancelledTokens,
        long skippedTokens,
        long activeTokens
) {
}