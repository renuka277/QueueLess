
package com.queueless.controller;

import com.queueless.dto.NotificationResponse;
import com.queueless.service.NotificationService;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(
            NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @PutMapping("/{notificationId}/read")
    public NotificationResponse markAsRead(
            @PathVariable Long notificationId) {

        return notificationService.markAsRead(notificationId);
    }

    @GetMapping("/unread-count")
    public long getUnreadCount() {
        return notificationService.getUnreadCount();
    }

    @GetMapping("/my")
    public List<NotificationResponse> getMyNotifications() {
        return notificationService.getMyNotifications();
    }

    // Admin: View all notifications
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/admin/all")
    public List<NotificationResponse> getAllNotifications() {
        return notificationService.getAllNotifications();
    }
}
