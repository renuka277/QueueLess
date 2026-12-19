package com.queueless.dto;

public record ServiceResponse(
    Long branchServiceId,
    Long serviceId,
    String serviceName,
    String serviceCode,
    String description,
    Integer averageServiceTime
) {}