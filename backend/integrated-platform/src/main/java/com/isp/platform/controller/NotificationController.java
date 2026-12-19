
package com.isp.platform.controller;

import com.isp.platform.entity.Notification;
import com.isp.platform.entity.User;
import com.isp.platform.repository.UserRepository;
import com.isp.platform.service.NotificationService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/student/notifications")
@PreAuthorize("hasRole('STUDENT')")
public class NotificationController {

    private final NotificationService notificationService;
    private final UserRepository userRepository;

    public NotificationController(
            NotificationService notificationService,
            UserRepository userRepository) {

        this.notificationService = notificationService;
        this.userRepository = userRepository;
    }

    // Get all notifications
    @GetMapping
    public ResponseEntity<List<Notification>> getNotifications(
            Authentication authentication) {

        User student = getAuthenticatedStudent(authentication);

        return ResponseEntity.ok(
                notificationService.getStudentNotifications(student.getId())
        );
    }

    // Get unread notification count
    @GetMapping("/unread-count")
    public ResponseEntity<Map<String, Long>> getUnreadCount(
            Authentication authentication) {

        User student = getAuthenticatedStudent(authentication);

        long count = notificationService.getUnreadCount(student.getId());

        return ResponseEntity.ok(Map.of("unreadCount", count));
    }

    // Mark one notification as read
    @PatchMapping("/{notificationId}/read")
    public ResponseEntity<Map<String, String>> markAsRead(
            @PathVariable Long notificationId,
            Authentication authentication) {

        User student = getAuthenticatedStudent(authentication);

        notificationService.markAsRead(
                notificationId,
                student.getId()
        );

        return ResponseEntity.ok(
                Map.of("message", "Notification marked as read.")
        );
    }

    // Mark all notifications as read
    @PatchMapping("/read-all")
    public ResponseEntity<Map<String, String>> markAllAsRead(
            Authentication authentication) {

        User student = getAuthenticatedStudent(authentication);

        notificationService.markAllAsRead(student.getId());

        return ResponseEntity.ok(
                Map.of("message", "All notifications marked as read.")
        );
    }

    // Identify student using authenticated account, never a client-supplied ID
    private User getAuthenticatedStudent(Authentication authentication) {

        return userRepository.findByEmail(authentication.getName())
                .filter(user -> user.isEnabled())
                .orElseThrow(() ->
                        new IllegalStateException("Active student account not found.")
                );
    }
}
