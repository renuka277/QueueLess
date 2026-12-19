
package com.queueless.dto;

import com.queueless.entity.User;
import java.time.LocalDateTime;

public record UserResponse(
        Long userId,
        String fullName,
        String email,
        String phone,
        String role,
        LocalDateTime createdAt,
        Boolean isActive
) {
    public static UserResponse from(User user) {
        return new UserResponse(
                user.getUserId(),
                user.getFullName(),
                user.getEmail(),
                user.getPhone(),
                user.getRole().name(),
                user.getCreatedAt(),
                user.getIsActive()
        );
    }
}
