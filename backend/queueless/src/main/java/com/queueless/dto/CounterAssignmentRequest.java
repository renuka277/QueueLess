package com.queueless.dto;

import jakarta.validation.constraints.NotNull;

public record CounterAssignmentRequest(

        @NotNull
        Long userId,

        @NotNull
        Long counterId
) {
}