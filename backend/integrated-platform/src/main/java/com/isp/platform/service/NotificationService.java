
package com.isp.platform.service;

import com.isp.platform.entity.Admission;
import com.isp.platform.entity.Notification;
import com.isp.platform.repository.NotificationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    // Create notification when admin approves admission
    public void notifyAdmissionApproved(Admission admission) {

        Notification notification = new Notification();

        notification.setUserId(admission.getStudentId());
        notification.setTitle("Admission Request Approved!");

        notification.setMessage(
            "Your admission request with " +
            admission.getTeacherName() +
            " has been approved by the administrator."
        );

        notification.setType("ADMISSION_APPROVED");
        notification.setRelatedAdmissionId(admission.getId());
        notification.setRead(false);

        notificationRepository.save(notification);
    }

    // Create notification when teacher approves the student
    public void notifyStudentTeacherApproved(Admission admission) {

        Notification notification = new Notification();

        notification.setUserId(admission.getStudentId());
        notification.setTitle("Teacher Confirmed Your Admission!");

        notification.setMessage(
            "Congratulations! You are now a student of " +
            admission.getTeacherName() + "."
        );

        notification.setType("TEACHER_APPROVED");
        notification.setRelatedAdmissionId(admission.getId());
        notification.setRead(false);

        notificationRepository.save(notification);
    }

    // Get all notifications for a student
    public List<Notification> getStudentNotifications(Long userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    // Get unread notifications
    public List<Notification> getUnreadNotifications(Long userId) {
        return notificationRepository
                .findByUserIdAndIsReadFalseOrderByCreatedAtDesc(userId);
    }

    // Get unread notification count
    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    // Mark one notification as read
    @Transactional
    public void markAsRead(Long notificationId, Long userId) {

        Notification notification = notificationRepository
                .findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found"));

        if (!notification.getUserId().equals(userId)) {
            throw new RuntimeException("You cannot access this notification");
        }

        notification.setRead(true);
    }

    // Mark all notifications as read
    @Transactional
    public void markAllAsRead(Long userId) {

        List<Notification> notifications =
                notificationRepository.findByUserIdAndIsReadFalseOrderByCreatedAtDesc(userId);

        notifications.forEach(notification -> notification.setRead(true));
    }
}
