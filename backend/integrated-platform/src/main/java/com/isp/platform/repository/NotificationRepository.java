
package com.isp.platform.repository;

import com.isp.platform.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {

    // Get all notifications for a student, newest first
    List<Notification> findByUserIdOrderByCreatedAtDesc(Long userId);

    // Get unread notifications
    List<Notification> findByUserIdAndIsReadFalseOrderByCreatedAtDesc(Long userId);

    // Count unread notifications
    long countByUserIdAndIsReadFalse(Long userId);
}
