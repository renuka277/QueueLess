
package com.queueless.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record StaffUpdateRequest(
        @NotBlank String fullName,
        @NotBlank @Email String email,
        @NotBlank String phone
) {
}
