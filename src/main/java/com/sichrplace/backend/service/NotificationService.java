package com.sichrplace.backend.service;

import com.sichrplace.backend.dto.NotificationDto;
import com.sichrplace.backend.model.Notification;

import java.util.List;

public interface NotificationService {

    NotificationDto createNotification(Long recipientId, Notification.NotificationType type,
                                       String title, String message, String actionUrl);

    NotificationDto markAsRead(Long notificationId, Long userId);

    List<NotificationDto> getNotificationsForUser(Long userId);

    long getUnreadCount(Long userId);
}
