
package com.queueless.dto;

import com.queueless.entity.Notification;
import java.time.LocalDateTime;

public record NotificationResponse(
        Long notificationId,
        Long userId,
        Long tokenId,
        String message,
        Boolean isRead,
        LocalDateTime createdAt
) {
    public static NotificationResponse from(Notification notification) {
        return new NotificationResponse(
                notification.getNotificationId(),
                notification.getUserId(),
                notification.getTokenId(),
                notification.getMessage(),
                notification.getIsRead(),
                notification.getCreatedAt()
        );
    }
}
