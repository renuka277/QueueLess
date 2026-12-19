package com.queueless.dto;

import java.time.LocalDateTime;

public record QueueStatusResponse(
        Long tokenId,
        String tokenNumber,
        String status,
        Integer queuePosition,
        Integer estimatedWaitMinutes,
        LocalDateTime estimatedServiceTime
) {
}