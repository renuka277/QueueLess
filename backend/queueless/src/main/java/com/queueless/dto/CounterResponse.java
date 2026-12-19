package com.queueless.dto;

public record CounterResponse(
        Long counterId,
        String counterName,
        String counterCode,
        String counterStatus,
        Long branchServiceId
) {
}