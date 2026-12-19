
package com.queueless.repository;

import java.util.Optional;
import java.util.List;

import com.queueless.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NotificationRepository
        extends JpaRepository<Notification, Long> {

    long countByUserIdAndIsReadFalse(Long userId);

    List<Notification> findByUserIdOrderByCreatedAtDesc(Long userId);

    Optional<Notification> findByNotificationIdAndUserId(
            Long notificationId,
            Long userId
    );

    // Admin: Retrieve all notifications
    List<Notification> findAllByOrderByCreatedAtDesc();
}
