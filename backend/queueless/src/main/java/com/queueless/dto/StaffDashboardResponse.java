package com.queueless.dto;

import java.util.List;

public record StaffDashboardResponse(
        Long staffId,
        String staffName,
        List<CounterDashboardResponse> counters
) {
    public record CounterDashboardResponse(
            Long counterId,
            String counterName,
            Long branchServiceId,
            String serviceName,
            long waitingCustomers,
            TokenResponse currentServingToken,
            TokenResponse nextWaitingToken
    ) {
    }
}