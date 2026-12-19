package com.queueless.dto;

import java.time.LocalDate;

public record DailyReportResponse(
        LocalDate date,
        long totalTokens,
        long waitingTokens,
        long calledTokens,
        long servingTokens,
        long completedTokens,
        long cancelledTokens,
        long skippedTokens
) {
}