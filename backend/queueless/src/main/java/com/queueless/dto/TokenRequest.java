
package com.queueless.dto;

import jakarta.validation.constraints.NotNull;

public record TokenRequest(
    @NotNull(message = "Branch service ID is required")
    Long branchServiceId
    
) {}
