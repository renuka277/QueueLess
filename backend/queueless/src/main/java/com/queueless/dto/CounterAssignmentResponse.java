package com.queueless.dto;

import java.time.LocalDateTime;

public record CounterAssignmentResponse(
        Long assignmentId,
        Long userId,
        String staffName,
        Long counterId,
        String counterName,
        LocalDateTime assignedAt
) {
}