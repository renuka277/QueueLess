package com.queueless.service;

import com.queueless.dto.NotificationResponse;
import com.queueless.entity.Notification;
import com.queueless.entity.User;
import com.queueless.repository.NotificationRepository;
import com.queueless.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(
            NotificationRepository notificationRepository,
            UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }
    public long getUnreadCount() {

    String email = SecurityContextHolder.getContext()
            .getAuthentication()
            .getName();

    User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "User not found"));

    return notificationRepository
            .countByUserIdAndIsReadFalse(user.getUserId());
}
// Admin: Retrieve all notifications
public List<NotificationResponse> getAllNotifications() {

    return notificationRepository
            .findAllByOrderByCreatedAtDesc()
            .stream()
            .map(NotificationResponse::from)
            .toList();
}
    public List<NotificationResponse> getMyNotifications() {

        String email = SecurityContextHolder.getContext()
                .getAuthentication().getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        return notificationRepository
                .findByUserIdOrderByCreatedAtDesc(user.getUserId())
                .stream()
                .map(NotificationResponse::from)
                .toList();
    }
public NotificationResponse markAsRead(Long notificationId) {

    String email = SecurityContextHolder.getContext()
            .getAuthentication().getName();

    User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "User not found"));

    Notification notification = notificationRepository
            .findByNotificationIdAndUserId(
                    notificationId, user.getUserId())
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Notification not found"));

    notification.setIsRead(true);

    return NotificationResponse.from(
            notificationRepository.save(notification));
}
    public void createNotification(
            Long userId, Long tokenId, String message) {

        Notification notification = new Notification();

        notification.setUserId(userId);
        notification.setTokenId(tokenId);
        notification.setMessage(message);
        notification.setIsRead(false);
        notification.setCreatedAt(LocalDateTime.now());

        notificationRepository.save(notification);
    }
}