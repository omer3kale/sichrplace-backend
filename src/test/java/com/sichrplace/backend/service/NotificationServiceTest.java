package com.sichrplace.backend.service;

import com.sichrplace.backend.dto.NotificationDto;
import com.sichrplace.backend.model.Notification;
import com.sichrplace.backend.model.User;
import com.sichrplace.backend.repository.NotificationRepository;
import com.sichrplace.backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("NotificationService — Create, MarkRead, List, UnreadCount")
class NotificationServiceTest {

    @Mock private NotificationRepository notificationRepository;
    @Mock private UserRepository userRepository;

    @InjectMocks private NotificationServiceImpl notificationService;

    private User recipient;

    @BeforeEach
    void setUp() {
        recipient = User.builder()
                .id(1L).email("user@example.com").passwordHash("hashed")
                .firstName("Jane").lastName("Doe")
                .role(User.UserRole.TENANT).isActive(true).build();
    }

    // ──────────────────────────────────────────────
    @Nested
    @DisplayName("createNotification")
    class Create {

        @Test
        @DisplayName("creates notification for valid recipient")
        void createsForValidRecipient() {
            when(userRepository.findById(1L)).thenReturn(Optional.of(recipient));
            when(notificationRepository.save(any(Notification.class)))
                    .thenAnswer(inv -> {
                        Notification n = inv.getArgument(0);
                        n.setId(10L);
                        return n;
                    });

            NotificationDto dto = notificationService.createNotification(
                    1L, Notification.NotificationType.VIEWING_APPROVED,
                    "Termin bestätigt", "Ihr Termin wurde bestätigt.",
                    "/viewings/1");

            assertNotNull(dto);
            assertEquals(1L, dto.getRecipientId());
            assertEquals("VIEWING_APPROVED", dto.getNotificationType());
            assertEquals("Termin bestätigt", dto.getTitle());
            assertEquals("/viewings/1", dto.getActionUrl());
            assertFalse(dto.getIsRead());
            verify(notificationRepository).save(any(Notification.class));
        }

        @Test
        @DisplayName("returns null for null recipientId")
        void returnsNullForNullRecipient() {
            NotificationDto dto = notificationService.createNotification(
                    null, Notification.NotificationType.SYSTEM_ANNOUNCEMENT,
                    "Broadcast", "Hello", null);

            assertNull(dto);
            verify(notificationRepository, never()).save(any());
        }

        @Test
        @DisplayName("rejects unknown recipient")
        void rejectsUnknownRecipient() {
            when(userRepository.findById(999L)).thenReturn(Optional.empty());

            assertThrows(IllegalArgumentException.class,
                    () -> notificationService.createNotification(
                            999L, Notification.NotificationType.MESSAGE_RECEIVED,
                            "Test", "Test", null));
        }
    }

    // ──────────────────────────────────────────────
    @Nested
    @DisplayName("markAsRead")
    class MarkRead {

        @Test
        @DisplayName("marks unread notification as read")
        void marksUnread() {
            Notification n = Notification.builder()
                    .id(10L).recipient(recipient)
                    .notificationType(Notification.NotificationType.VIEWING_APPROVED)
                    .title("Termin").message("Bestätigt")
                    .isRead(false).createdAt(LocalDateTime.now())
                    .build();
            when(notificationRepository.findById(10L)).thenReturn(Optional.of(n));
            when(notificationRepository.save(any(Notification.class)))
                    .thenAnswer(inv -> inv.getArgument(0));

            NotificationDto dto = notificationService.markAsRead(10L, 1L);

            assertTrue(dto.getIsRead());
            assertNotNull(dto.getReadAt());
            verify(notificationRepository).save(any(Notification.class));
        }

        @Test
        @DisplayName("does not re-save already-read notification")
        void alreadyRead() {
            Notification n = Notification.builder()
                    .id(10L).recipient(recipient)
                    .notificationType(Notification.NotificationType.VIEWING_APPROVED)
                    .title("Termin").message("Bestätigt")
                    .isRead(true).readAt(LocalDateTime.of(2025, 12, 1, 10, 0))
                    .createdAt(LocalDateTime.now())
                    .build();
            when(notificationRepository.findById(10L)).thenReturn(Optional.of(n));

            NotificationDto dto = notificationService.markAsRead(10L, 1L);

            assertTrue(dto.getIsRead());
            verify(notificationRepository, never()).save(any());
        }

        @Test
        @DisplayName("rejects markAsRead from non-recipient")
        void rejectsNonRecipient() {
            Notification n = Notification.builder()
                    .id(10L).recipient(recipient)
                    .notificationType(Notification.NotificationType.MESSAGE_RECEIVED)
                    .title("Test").message("Test")
                    .isRead(false).createdAt(LocalDateTime.now())
                    .build();
            when(notificationRepository.findById(10L)).thenReturn(Optional.of(n));

            assertThrows(SecurityException.class,
                    () -> notificationService.markAsRead(10L, 999L));
        }
    }

    // ──────────────────────────────────────────────
    @Nested
    @DisplayName("getNotificationsForUser + getUnreadCount")
    class ListAndCount {

        @Test
        @DisplayName("returns all notifications sorted by createdAt DESC")
        void returnsList() {
            Notification n1 = Notification.builder()
                    .id(1L).recipient(recipient)
                    .notificationType(Notification.NotificationType.VIEWING_APPROVED)
                    .title("First").message("First msg")
                    .isRead(true).readAt(LocalDateTime.now())
                    .createdAt(LocalDateTime.of(2025, 12, 1, 10, 0)).build();
            Notification n2 = Notification.builder()
                    .id(2L).recipient(recipient)
                    .notificationType(Notification.NotificationType.MESSAGE_RECEIVED)
                    .title("Second").message("Second msg")
                    .isRead(false)
                    .createdAt(LocalDateTime.of(2025, 12, 2, 14, 0)).build();
            when(notificationRepository.findAllByRecipientIdOrderByCreatedAtDesc(1L))
                    .thenReturn(List.of(n2, n1));

            List<NotificationDto> result = notificationService.getNotificationsForUser(1L);

            assertEquals(2, result.size());
            assertEquals("Second", result.get(0).getTitle());
            assertEquals("First", result.get(1).getTitle());
        }

        @Test
        @DisplayName("returns unread count")
        void unreadCount() {
            when(notificationRepository.countByRecipientIdAndIsReadFalse(1L)).thenReturn(3L);

            long count = notificationService.getUnreadCount(1L);

            assertEquals(3L, count);
        }

        @Test
        @DisplayName("returns empty list for user with no notifications")
        void emptyList() {
            when(notificationRepository.findAllByRecipientIdOrderByCreatedAtDesc(1L))
                    .thenReturn(List.of());

            List<NotificationDto> result = notificationService.getNotificationsForUser(1L);

            assertTrue(result.isEmpty());
        }
    }
}
